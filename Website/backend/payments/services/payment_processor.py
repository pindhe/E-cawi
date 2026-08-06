"""Central payment orchestration service."""

import logging
import uuid
from decimal import Decimal

from django.db import transaction
from django.utils import timezone

from campaigns.models import Campaign
from donations.models import Donation
from orders.models import Order, OrderItem
from payments.models import AuditLog, Payment, PaymentAttempt, Transaction
from payments.services.edahab_service import EdahabGateway
from payments.services.stripe_service import StripeGateway
from payments.services.zaad_service import ZaadGateway

logger = logging.getLogger(__name__)

GATEWAYS = {
    'stripe': StripeGateway,
    'zaad': ZaadGateway,
    'edahab': EdahabGateway,
}


def get_gateway(provider: str):
    gateway_cls = GATEWAYS.get(provider)
    if not gateway_cls:
        raise ValueError(f'Unsupported payment provider: {provider}')
    return gateway_cls()


def log_audit(action: str, entity_type: str, entity_id: str, user=None, details=None, ip=None):
    AuditLog.objects.create(
        user=user,
        action=action,
        entity_type=entity_type,
        entity_id=str(entity_id),
        details=details or {},
        ip_address=ip,
    )


@transaction.atomic
def create_checkout(
    *,
    campaign_id: int,
    amount: Decimal,
    provider: str,
    customer_name: str,
    customer_email: str,
    customer_phone: str = '',
    is_anonymous: bool = False,
    message: str = '',
    transfer_reference: str = '',
    user=None,
    success_url: str = '',
    cancel_url: str = '',
    ip_address: str | None = None,
) -> dict:
    """Create order, donation, payment and initiate gateway."""
    campaign = Campaign.objects.select_for_update().get(pk=campaign_id, status='approved')

    from campaigns.expiry import accepts_donations
    if not accepts_donations(campaign):
        raise ValueError('This campaign is no longer accepting donations.')

    order = Order.objects.create(
        user=user if user and user.is_authenticated else None,
        customer_name=customer_name,
        customer_email=customer_email,
        customer_phone=customer_phone,
        subtotal=amount,
        tax=Decimal('0'),
        discount=Decimal('0'),
        total=amount,
        currency='USD',
        status=Order.Status.PENDING,
        metadata={'campaign_id': campaign.id, 'campaign_slug': campaign.slug},
    )

    OrderItem.objects.create(
        order=order,
        campaign=campaign,
        name=campaign.title,
        quantity=1,
        unit_price=amount,
        total=amount,
    )

    donation = Donation.objects.create(
        campaign=campaign,
        donor=user if user and user.is_authenticated else None,
        order=order,
        amount=amount,
        payment_method=provider,
        status=Donation.Status.PENDING,
        is_anonymous=is_anonymous,
        message=message,
        donor_name=customer_name,
        donor_email=customer_email,
        donor_phone=customer_phone,
        transaction_ref=transfer_reference,
    )

    idempotency_key = f'{order.order_number}-{provider}'
    payment = Payment.objects.create(
        user=user if user and user.is_authenticated else None,
        order=order,
        donation=donation,
        provider=provider,
        amount=amount,
        currency='USD',
        status=Payment.Status.PENDING,
        phone_number=customer_phone,
        email=customer_email,
        idempotency_key=idempotency_key,
        metadata={
            'campaign_id': campaign.id,
            'campaign_title': campaign.title,
            'transfer_reference': transfer_reference,
        },
    )

    log_audit('checkout_created', 'payment', payment.id, user=user, details={'provider': provider}, ip=ip_address)

    if provider == 'bank':
        payment.status = Payment.Status.PROCESSING
        payment.save(update_fields=['status', 'updated_at'])
        donation.status = Donation.Status.PROCESSING
        donation.save(update_fields=['status'])
        order.status = Order.Status.PROCESSING
        order.save(update_fields=['status', 'updated_at'])
        return {
            'payment_id': str(payment.id),
            'reference': payment.reference,
            'order_number': order.order_number,
            'donation_id': str(donation.id),
            'status': 'processing',
            'message': 'Bank transfer initiated. Complete transfer using provided details.',
            'requires_action': True,
        }

    gateway = get_gateway(provider)
    metadata = {
        'order_number': order.order_number,
        'campaign_title': campaign.title,
        'description': f'Donation to {campaign.title}',
        'product_name': campaign.title,
    }

    if provider == 'stripe' and success_url and cancel_url:
        result = gateway.create_checkout_session(
            amount=amount,
            currency='USD',
            reference=payment.reference,
            success_url=success_url,
            cancel_url=cancel_url,
            email=customer_email,
            metadata=metadata,
        )
    else:
        result = gateway.initiate(
            amount=amount,
            currency='USD',
            reference=payment.reference,
            phone=customer_phone,
            email=customer_email,
            metadata=metadata,
        )

    attempt_num = payment.attempts.count() + 1
    PaymentAttempt.objects.create(
        payment=payment,
        attempt_number=attempt_num,
        status=Payment.Status.PROCESSING if result.success else Payment.Status.FAILED,
        provider_response=result.metadata or {},
        error_message='' if result.success else result.message,
    )

    if not result.success:
        fail_payment(payment, result.message)
        return {
            'payment_id': str(payment.id),
            'reference': payment.reference,
            'status': 'failed',
            'message': result.message,
        }

    payment.status = Payment.Status.PROCESSING
    payment.transaction_id = result.transaction_id
    payment.metadata.update(result.metadata or {})
    payment.save(update_fields=['status', 'transaction_id', 'metadata', 'updated_at'])

    donation.status = Donation.Status.PROCESSING
    donation.transaction_ref = result.transaction_id
    donation.save(update_fields=['status', 'transaction_ref'])

    order.status = Order.Status.PROCESSING
    order.save(update_fields=['status', 'updated_at'])

    return {
        'payment_id': str(payment.id),
        'reference': payment.reference,
        'order_number': order.order_number,
        'donation_id': str(donation.id),
        'transaction_id': result.transaction_id,
        'client_secret': result.client_secret,
        'checkout_url': result.checkout_url,
        'status': 'processing',
        'message': result.message,
        'requires_action': result.requires_action,
    }


def complete_payment(payment: Payment, transaction_id: str = '', raw_data: dict | None = None) -> Payment:
    """Mark payment as paid and trigger post-payment workflow."""
    if payment.status == Payment.Status.PAID:
        return payment

    with transaction.atomic():
        payment = Payment.objects.select_for_update().get(pk=payment.pk)
        if payment.status == Payment.Status.PAID:
            return payment

        now = timezone.now()
        payment.status = Payment.Status.PAID
        payment.paid_at = now
        if transaction_id:
            payment.transaction_id = transaction_id
        payment.save()

        Transaction.objects.create(
            payment=payment,
            provider=payment.provider,
            transaction_id=payment.transaction_id,
            amount=payment.amount,
            currency=payment.currency,
            status='paid',
            raw_data=raw_data or {},
        )

        if payment.donation_id:
            donation = Donation.objects.select_for_update().get(pk=payment.donation_id)
            donation.status = Donation.Status.COMPLETED
            donation.paid_at = now
            donation.transaction_ref = payment.transaction_id
            donation.save()

            from django.db.models import F
            Campaign.objects.filter(pk=donation.campaign_id).update(
                raised_amount=F('raised_amount') + donation.amount,
                donor_count=F('donor_count') + 1,
            )

        if payment.order_id:
            order = Order.objects.select_for_update().get(pk=payment.order_id)
            order.status = Order.Status.PAID
            order.paid_at = now
            order.save()

        log_audit('payment_completed', 'payment', payment.id, user=payment.user)

    from payments.tasks import process_successful_payment
    process_successful_payment.delay(str(payment.id))
    return payment


def fail_payment(payment: Payment, reason: str = '') -> Payment:
    with transaction.atomic():
        payment = Payment.objects.select_for_update().get(pk=payment.pk)
        payment.status = Payment.Status.FAILED
        payment.metadata['failure_reason'] = reason
        payment.save()

        if payment.donation_id:
            Donation.objects.filter(pk=payment.donation_id).update(status=Donation.Status.FAILED)
        if payment.order_id:
            Order.objects.filter(pk=payment.order_id).update(status=Order.Status.FAILED)

    from payments.tasks import process_failed_payment
    process_failed_payment.delay(str(payment.id), reason)
    return payment


def verify_payment(payment: Payment) -> dict:
    """Verify payment status with provider."""
    if payment.status == Payment.Status.PAID:
        return {'status': 'paid', 'verified': True}

    if payment.provider in ('bank', 'premier'):
        return {'status': payment.status, 'verified': payment.status == Payment.Status.PAID}

    gateway = get_gateway(payment.provider)
    result = gateway.verify(payment.transaction_id)

    if result.success and result.status == 'paid':
        complete_payment(payment, result.transaction_id, result.raw)
        return {'status': 'paid', 'verified': True}

    if result.status in ('failed', 'cancelled'):
        fail_payment(payment, result.message)
        return {'status': result.status, 'verified': True}

    return {'status': result.status or 'pending', 'verified': False}


def process_refund(payment: Payment, amount: Decimal | None = None, reason: str = '', user=None) -> dict:
    from payments.models import Refund

    if payment.status != Payment.Status.PAID:
        return {'success': False, 'message': 'Only paid payments can be refunded.'}

    refund_amount = amount or payment.amount
    refund = Refund.objects.create(
        payment=payment,
        amount=refund_amount,
        reason=reason,
        processed_by=user,
        status=Refund.Status.PROCESSING,
    )

    if payment.provider == 'stripe':
        gateway = get_gateway('stripe')
        result = gateway.refund(payment.transaction_id, refund_amount, reason)
    elif payment.provider == 'edahab':
        gateway = get_gateway('edahab')
        result = gateway.refund(payment.transaction_id, refund_amount, reason)
    else:
        result = type('R', (), {'success': True, 'refund_id': f'MANUAL-{uuid.uuid4().hex[:8]}', 'message': ''})()

    if result.success:
        refund.status = Refund.Status.COMPLETED
        refund.provider_refund_id = result.refund_id
        refund.completed_at = timezone.now()
        refund.save()

        payment.status = Payment.Status.REFUNDED
        payment.save()
        if payment.donation_id:
            Donation.objects.filter(pk=payment.donation_id).update(status=Donation.Status.REFUNDED)
        if payment.order_id:
            Order.objects.filter(pk=payment.order_id).update(status=Order.Status.REFUNDED)

        from payments.tasks import process_refund_completed
        process_refund_completed.delay(str(refund.id))
        return {'success': True, 'refund_id': str(refund.id)}

    refund.status = Refund.Status.FAILED
    refund.save()
    return {'success': False, 'message': result.message}
