"""Celery background tasks for payment processing."""

import logging

from celery import shared_task
from django.core.mail import send_mail
from django.conf import settings
from django.utils import timezone

logger = logging.getLogger(__name__)


@shared_task(bind=True, max_retries=3, default_retry_delay=60)
def process_successful_payment(self, payment_id: str):
    from payments.models import Payment
    from payments.services.payment_processor import log_audit

    try:
        payment = Payment.objects.select_related('order', 'donation', 'donation__campaign').get(pk=payment_id)
    except Payment.DoesNotExist:
        logger.error('Payment %s not found', payment_id)
        return

    generate_invoice_for_payment.delay(payment_id)
    send_payment_success_email.delay(payment_id)
    send_payment_success_sms.delay(payment_id)

    if payment.donation_id:
        from notifications.services import notify_donation_received, notify_goal_reached
        donation = payment.donation
        notify_donation_received(donation)
        campaign = donation.campaign
        campaign.refresh_from_db()
        if campaign.raised_amount >= campaign.goal_amount:
            notify_goal_reached(campaign)

    log_audit('payment_success_processed', 'payment', payment_id)


@shared_task
def process_failed_payment(payment_id: str, reason: str = ''):
    send_payment_failed_email.delay(payment_id, reason)
    send_payment_failed_sms.delay(payment_id)


@shared_task
def process_refund_completed(refund_id: str):
    from payments.models import Refund
    try:
        refund = Refund.objects.select_related('payment').get(pk=refund_id)
    except Refund.DoesNotExist:
        return
    send_refund_email.delay(str(refund.payment_id))


@shared_task
def send_invoice_email(invoice_id: str):
    from invoices.services import send_invoice_email_task
    send_invoice_email_task(invoice_id)


@shared_task(bind=True, max_retries=3, default_retry_delay=30)
def generate_invoice_for_payment(self, payment_id: str):
    from payments.models import Payment
    from invoices.services import generate_invoice_pdf

    try:
        payment = Payment.objects.select_related('order').get(pk=payment_id)
        generate_invoice_pdf(payment)
    except Exception as exc:
        logger.exception('Invoice generation failed')
        raise self.retry(exc=exc)


@shared_task
def send_payment_success_email(payment_id: str):
    from payments.models import Payment
    try:
        payment = Payment.objects.select_related('order', 'donation__campaign', 'donation__donor').get(pk=payment_id)
    except Payment.DoesNotExist:
        return

    donor = payment.donation.donor if payment.donation_id else None
    if donor is not None and not donor.email_notifications:
        return

    email = payment.email or (payment.order.customer_email if payment.order_id else '')
    if not email:
        return

    campaign_title = ''
    if payment.donation_id:
        campaign_title = payment.donation.campaign.title

    send_mail(
        subject='Payment Successful - ilacaawi',
        message=(
            f'Thank you! Your payment of ${payment.amount} was successful.\n'
            f'Reference: {payment.reference}\n'
            f'Campaign: {campaign_title}\n'
            f'Transaction ID: {payment.transaction_id}'
        ),
        from_email=settings.DEFAULT_FROM_EMAIL,
        recipient_list=[email],
        fail_silently=True,
    )


@shared_task
def send_payment_failed_email(payment_id: str, reason: str = ''):
    from payments.models import Payment
    try:
        payment = Payment.objects.select_related('order', 'donation__donor').get(pk=payment_id)
    except Payment.DoesNotExist:
        return

    donor = payment.donation.donor if payment.donation_id else None
    if donor is not None and not donor.email_notifications:
        return

    email = payment.email or (payment.order.customer_email if payment.order_id else '')
    if not email:
        return

    send_mail(
        subject='Payment Failed - ilacaawi',
        message=f'Your payment (ref: {payment.reference}) could not be completed. {reason}',
        from_email=settings.DEFAULT_FROM_EMAIL,
        recipient_list=[email],
        fail_silently=True,
    )


@shared_task
def send_refund_email(payment_id: str):
    from payments.models import Payment
    try:
        payment = Payment.objects.get(pk=payment_id)
    except Payment.DoesNotExist:
        return
    email = payment.email
    if not email:
        return
    send_mail(
        subject='Refund Completed - ilacaawi',
        message=f'Your refund for payment {payment.reference} has been processed.',
        from_email=settings.DEFAULT_FROM_EMAIL,
        recipient_list=[email],
        fail_silently=True,
    )


@shared_task
def send_payment_success_sms(payment_id: str):
    from payments.models import Payment
    from payments.services.sms_service import send_sms
    try:
        payment = Payment.objects.select_related('donation__donor').get(pk=payment_id)
    except Payment.DoesNotExist:
        return

    donor = payment.donation.donor if payment.donation_id else None
    if donor is not None and not donor.sms_notifications:
        return

    if payment.phone_number:
        send_sms(
            payment.phone_number,
            f'ilacaawi: Payment of ${payment.amount} successful. Ref: {payment.reference}',
        )


@shared_task
def send_payment_failed_sms(payment_id: str):
    from payments.models import Payment
    from payments.services.sms_service import send_sms
    try:
        payment = Payment.objects.select_related('donation__donor').get(pk=payment_id)
    except Payment.DoesNotExist:
        return

    donor = payment.donation.donor if payment.donation_id else None
    if donor is not None and not donor.sms_notifications:
        return

    if payment.phone_number:
        send_sms(payment.phone_number, f'ilacaawi: Payment failed. Ref: {payment.reference}')


@shared_task(bind=True, max_retries=5, default_retry_delay=120)
def retry_failed_webhook(self, webhook_log_id: str):
    from payments.models import WebhookLog
    from payments.webhooks import dispatch_webhook

    try:
        log = WebhookLog.objects.get(pk=webhook_log_id)
    except WebhookLog.DoesNotExist:
        return

    if log.is_processed:
        return

    try:
        dispatch_webhook(log)
        log.is_processed = True
        log.processed_at = timezone.now()
        log.save()
    except Exception as exc:
        log.retry_count += 1
        log.processing_error = str(exc)
        log.save()
        raise self.retry(exc=exc)
