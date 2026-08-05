import json
import logging

from django.utils import timezone
from django.views.decorators.csrf import csrf_exempt
from rest_framework import generics, permissions, status, views
from rest_framework.response import Response

from payments.models import Payment, WebhookLog
from payments.serializers import (
    PaymentCreateSerializer,
    PaymentSerializer,
    PaymentVerifySerializer,
    RefundCreateSerializer,
    RefundSerializer,
    TransactionSerializer,
)
from payments.services.payment_processor import (
    complete_payment,
    create_checkout,
    fail_payment,
    process_refund,
    verify_payment,
)
from payments.services.stripe_service import StripeGateway
from payments.webhooks import dispatch_webhook

logger = logging.getLogger(__name__)


def get_client_ip(request):
    x_forwarded = request.META.get('HTTP_X_FORWARDED_FOR')
    if x_forwarded:
        return x_forwarded.split(',')[0].strip()
    return request.META.get('REMOTE_ADDR')


class PaymentListView(generics.ListAPIView):
    serializer_class = PaymentSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        qs = Payment.objects.filter(user=self.request.user).order_by('-created_at')
        provider = self.request.query_params.get('provider')
        status_filter = self.request.query_params.get('status')
        if provider:
            qs = qs.filter(provider=provider)
        if status_filter:
            qs = qs.filter(status=status_filter)
        return qs


class PaymentCreateView(views.APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request, provider_override=None):
        data = request.data.copy()
        if provider_override:
            data['provider'] = provider_override
        serializer = PaymentCreateSerializer(data=data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        user = request.user if request.user.is_authenticated else None

        result = create_checkout(
            campaign_id=data['campaign_id'],
            amount=data['amount'],
            provider=data['provider'],
            customer_name=data['customer_name'],
            customer_email=data['customer_email'],
            customer_phone=data.get('customer_phone', ''),
            is_anonymous=data.get('is_anonymous', False),
            message=data.get('message', ''),
            transfer_reference=data.get('transfer_reference', ''),
            user=user,
            success_url=data.get('success_url', ''),
            cancel_url=data.get('cancel_url', ''),
            ip_address=get_client_ip(request),
        )
        status_code = status.HTTP_201_CREATED if result.get('status') != 'failed' else status.HTTP_400_BAD_REQUEST
        return Response(result, status=status_code)


class PaymentVerifyView(views.APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = PaymentVerifySerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        if data.get('payment_id'):
            payment = Payment.objects.get(pk=data['payment_id'])
        else:
            payment = Payment.objects.get(reference=data['reference'])

        result = verify_payment(payment)
        payment.refresh_from_db()
        return Response({
            **result,
            'payment': PaymentSerializer(payment).data,
        })


class PaymentHistoryView(generics.ListAPIView):
    serializer_class = PaymentSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Payment.objects.filter(user=self.request.user).order_by('-created_at')


class RefundCreateView(views.APIView):
    permission_classes = [permissions.IsAdminUser]

    def post(self, request):
        serializer = RefundCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        payment = Payment.objects.get(pk=data['payment_id'])
        result = process_refund(
            payment,
            amount=data.get('amount'),
            reason=data.get('reason', ''),
            user=request.user,
        )
        status_code = status.HTTP_200_OK if result['success'] else status.HTTP_400_BAD_REQUEST
        return Response(result, status=status_code)


class RefundListView(generics.ListAPIView):
    serializer_class = RefundSerializer
    permission_classes = [permissions.IsAdminUser]

    def get_queryset(self):
        from payments.models import Refund
        return Refund.objects.select_related('payment').order_by('-created_at')[:50]


class StripeCreateView(views.APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        return PaymentCreateView().post(request)


class StripeConfigView(views.APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        from django.conf import settings
        return Response({'publishable_key': settings.STRIPE_PUBLISHABLE_KEY})


class StripeWebhookView(views.APIView):
    permission_classes = [permissions.AllowAny]
    authentication_classes = []

    def post(self, request):
        payload = request.body
        signature = request.META.get('HTTP_STRIPE_SIGNATURE', '')

        gateway = StripeGateway()
        event = gateway.verify_webhook_signature(payload, signature)

        if event is None:
            if not gateway.is_configured():
                try:
                    event = json.loads(payload)
                except json.JSONDecodeError:
                    return Response({'error': 'Invalid payload'}, status=400)
            else:
                return Response({'error': 'Invalid signature'}, status=400)

        event_id = event.get('id', f'local-{hash(payload)}')
        log, created = WebhookLog.objects.get_or_create(
            provider='stripe',
            event_id=str(event_id),
            defaults={
                'event_type': event.get('type', ''),
                'payload': event,
                'signature': signature,
                'is_valid': event is not None,
            },
        )

        if not created and log.is_processed:
            return Response({'status': 'already_processed'})

        try:
            dispatch_webhook(log)
            log.is_processed = True
            log.processed_at = timezone.now()
            log.save()
        except Exception as exc:
            log.processing_error = str(exc)
            log.save()
            from payments.tasks import retry_failed_webhook
            retry_failed_webhook.delay(str(log.id))
            logger.exception('Stripe webhook processing failed')

        return Response({'status': 'ok'})


class ZaadCreateView(views.APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        return PaymentCreateView().post(request, provider_override='zaad')


class ZaadWebhookView(views.APIView):
    permission_classes = [permissions.AllowAny]
    authentication_classes = []

    def post(self, request):
        payload = request.data if isinstance(request.data, dict) else json.loads(request.body)
        event_id = payload.get('transaction_id', payload.get('reference', str(hash(json.dumps(payload, sort_keys=True)))))

        log, created = WebhookLog.objects.get_or_create(
            provider='zaad',
            event_id=str(event_id),
            defaults={
                'event_type': payload.get('event', 'payment.callback'),
                'payload': payload,
                'is_valid': True,
            },
        )

        if not created and log.is_processed:
            return Response({'status': 'already_processed'})

        try:
            dispatch_webhook(log)
            log.is_processed = True
            log.processed_at = timezone.now()
            log.save()
        except Exception as exc:
            log.processing_error = str(exc)
            log.save()

        return Response({'status': 'ok'})


class EdahabCreateView(views.APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        return PaymentCreateView().post(request, provider_override='edahab')


class EdahabWebhookView(views.APIView):
    permission_classes = [permissions.AllowAny]
    authentication_classes = []

    def post(self, request):
        payload = request.data if isinstance(request.data, dict) else json.loads(request.body)
        event_id = payload.get('transaction_id', payload.get('reference', str(hash(json.dumps(payload, sort_keys=True)))))

        log, created = WebhookLog.objects.get_or_create(
            provider='edahab',
            event_id=str(event_id),
            defaults={
                'event_type': payload.get('event', 'payment.callback'),
                'payload': payload,
                'is_valid': True,
            },
        )

        if not created and log.is_processed:
            return Response({'status': 'already_processed'})

        try:
            dispatch_webhook(log)
            log.is_processed = True
            log.processed_at = timezone.now()
            log.save()
        except Exception as exc:
            log.processing_error = str(exc)
            log.save()

        return Response({'status': 'ok'})


class SandboxConfirmView(views.APIView):
    """Confirm sandbox mobile money payments for development."""

    permission_classes = [permissions.AllowAny]

    def post(self, request):
        reference = request.data.get('reference')
        if not reference:
            return Response({'detail': 'reference required'}, status=400)

        try:
            payment = Payment.objects.get(reference=reference)
        except Payment.DoesNotExist:
            return Response({'detail': 'Payment not found'}, status=404)

        if payment.status == Payment.Status.PAID:
            return Response({'status': 'paid', 'payment': PaymentSerializer(payment).data})

        complete_payment(payment, payment.transaction_id, {'sandbox_confirm': True})
        payment.refresh_from_db()
        return Response({'status': 'paid', 'payment': PaymentSerializer(payment).data})


class MobileWalletValidateView(views.APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        from payments.services.mobile_wallet_service import validate_wallet_number

        provider = request.data.get('provider')
        phone = request.data.get('phone', '')

        if provider not in ('zaad', 'edahab'):
            return Response({'detail': 'Invalid provider'}, status=400)

        result = validate_wallet_number(provider, phone)
        status_code = status.HTTP_200_OK if result['valid'] else status.HTTP_400_BAD_REQUEST
        return Response(result, status=status_code)


class MobileWalletVerifyPinView(views.APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        from payments.services.mobile_wallet_service import verify_wallet_pin

        session_id = request.data.get('session_id')
        pin = request.data.get('pin', '')

        if not session_id:
            return Response({'detail': 'session_id required'}, status=400)

        result = verify_wallet_pin(session_id, pin)
        status_code = status.HTTP_200_OK if result['valid'] else status.HTTP_400_BAD_REQUEST
        return Response(result, status=status_code)


class MobileWalletResendOtpView(views.APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        from payments.services.mobile_wallet_service import resend_wallet_otp

        session_id = request.data.get('session_id')
        if not session_id:
            return Response({'detail': 'session_id required'}, status=400)

        result = resend_wallet_otp(session_id)
        status_code = status.HTTP_200_OK if result['valid'] else status.HTTP_400_BAD_REQUEST
        return Response(result, status=status_code)


class MobileWalletVerifyOtpView(views.APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        from payments.services.mobile_wallet_service import verify_wallet_otp_and_pay

        session_id = request.data.get('session_id')
        otp = request.data.get('otp', '')

        if not session_id or not otp:
            return Response({'detail': 'session_id and otp required'}, status=400)

        checkout_data = {
            'campaign_id': request.data.get('campaign_id'),
            'amount': request.data.get('amount'),
            'customer_name': request.data.get('customer_name'),
            'customer_email': request.data.get('customer_email'),
            'is_anonymous': request.data.get('is_anonymous', False),
            'message': request.data.get('message', ''),
            'user': request.user if request.user.is_authenticated else None,
        }

        if not checkout_data['campaign_id'] or not checkout_data['amount']:
            return Response({'detail': 'campaign_id and amount required'}, status=400)

        result = verify_wallet_otp_and_pay(session_id, otp, checkout_data)
        status_code = status.HTTP_200_OK if result['success'] else status.HTTP_400_BAD_REQUEST
        return Response(result, status=status_code)
