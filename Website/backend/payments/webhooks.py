"""Webhook handlers for payment providers."""

import json
import logging
from django.utils import timezone

logger = logging.getLogger(__name__)


def dispatch_webhook(webhook_log):
    handlers = {
        'stripe': handle_stripe_webhook,
        'zaad': handle_zaad_webhook,
        'edahab': handle_edahab_webhook,
    }
    handler = handlers.get(webhook_log.provider)
    if handler:
        handler(webhook_log)


def handle_stripe_webhook(webhook_log):
    from payments.models import Payment
    from payments.services.payment_processor import complete_payment, fail_payment

    payload = webhook_log.payload
    event_type = payload.get('type', webhook_log.event_type)

    if event_type == 'payment_intent.succeeded':
        intent = payload.get('data', {}).get('object', {})
        reference = intent.get('metadata', {}).get('reference', '')
        if reference:
            try:
                payment = Payment.objects.get(reference=reference)
                complete_payment(payment, intent.get('id', ''), intent)
            except Payment.DoesNotExist:
                logger.warning('Payment not found for reference %s', reference)

    elif event_type == 'checkout.session.completed':
        session = payload.get('data', {}).get('object', {})
        reference = session.get('metadata', {}).get('reference') or session.get('client_reference_id', '')
        if reference:
            try:
                payment = Payment.objects.get(reference=reference)
                complete_payment(payment, session.get('payment_intent', session.get('id', '')), session)
            except Payment.DoesNotExist:
                logger.warning('Payment not found for reference %s', reference)

    elif event_type in ('payment_intent.payment_failed', 'checkout.session.expired'):
        obj = payload.get('data', {}).get('object', {})
        reference = obj.get('metadata', {}).get('reference', obj.get('client_reference_id', ''))
        if reference:
            try:
                payment = Payment.objects.get(reference=reference)
                fail_payment(payment, event_type)
            except Payment.DoesNotExist:
                pass


def handle_zaad_webhook(webhook_log):
    from payments.models import Payment
    from payments.services.payment_processor import complete_payment, fail_payment

    payload = webhook_log.payload
    reference = payload.get('reference', '')
    status = payload.get('status', '').lower()
    transaction_id = payload.get('transaction_id', '')

    if not reference:
        return

    try:
        payment = Payment.objects.get(reference=reference)
    except Payment.DoesNotExist:
        return

    if status in ('success', 'paid', 'completed'):
        complete_payment(payment, transaction_id, payload)
    elif status in ('failed', 'cancelled', 'expired'):
        fail_payment(payment, payload.get('message', status))


def handle_edahab_webhook(webhook_log):
    handle_zaad_webhook(webhook_log)
