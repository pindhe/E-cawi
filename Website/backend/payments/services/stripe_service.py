"""Stripe payment gateway integration."""

import logging
from decimal import Decimal

from django.conf import settings

from .base import BasePaymentGateway, PaymentInitResult, PaymentVerifyResult, RefundResult

logger = logging.getLogger(__name__)


class StripeGateway(BasePaymentGateway):
    provider = 'stripe'

    def __init__(self):
        self.secret_key = settings.STRIPE_SECRET_KEY
        self._stripe = None

    @property
    def stripe(self):
        if self._stripe is None:
            import stripe
            stripe.api_key = self.secret_key
            self._stripe = stripe
        return self._stripe

    def is_configured(self) -> bool:
        return bool(self.secret_key)

    def initiate(
        self,
        amount: Decimal,
        currency: str,
        reference: str,
        phone: str = '',
        email: str = '',
        metadata: dict | None = None,
    ) -> PaymentInitResult:
        if not self.is_configured():
            return PaymentInitResult(
                success=False,
                message='Stripe is not configured. Set STRIPE_SECRET_KEY.',
            )

        amount_cents = int(amount * 100)
        meta = {'reference': reference, **(metadata or {})}

        try:
            intent = self.stripe.PaymentIntent.create(
                amount=amount_cents,
                currency=currency.lower(),
                metadata=meta,
                receipt_email=email or None,
                automatic_payment_methods={'enabled': True},
                idempotency_key=reference,
            )
            return PaymentInitResult(
                success=True,
                client_secret=intent.client_secret,
                transaction_id=intent.id,
                requires_action=intent.status == 'requires_action',
                metadata={'payment_intent_id': intent.id, 'status': intent.status},
            )
        except Exception as exc:
            logger.exception('Stripe initiate failed')
            return PaymentInitResult(success=False, message=str(exc))

    def create_checkout_session(
        self,
        amount: Decimal,
        currency: str,
        reference: str,
        success_url: str,
        cancel_url: str,
        email: str = '',
        metadata: dict | None = None,
    ) -> PaymentInitResult:
        if not self.is_configured():
            return PaymentInitResult(success=False, message='Stripe is not configured.')

        try:
            session = self.stripe.checkout.Session.create(
                mode='payment',
                success_url=success_url,
                cancel_url=cancel_url,
                customer_email=email or None,
                client_reference_id=reference,
                metadata={'reference': reference, **(metadata or {})},
                line_items=[{
                    'price_data': {
                        'currency': currency.lower(),
                        'unit_amount': int(amount * 100),
                        'product_data': {'name': metadata.get('product_name', 'Donation') if metadata else 'Donation'},
                    },
                    'quantity': 1,
                }],
            )
            return PaymentInitResult(
                success=True,
                checkout_url=session.url,
                transaction_id=session.id,
                metadata={'session_id': session.id},
            )
        except Exception as exc:
            logger.exception('Stripe checkout session failed')
            return PaymentInitResult(success=False, message=str(exc))

    def verify(self, transaction_id: str) -> PaymentVerifyResult:
        if not self.is_configured():
            return PaymentVerifyResult(success=False, status='failed', message='Stripe not configured')

        try:
            if transaction_id.startswith('cs_'):
                session = self.stripe.checkout.Session.retrieve(transaction_id)
                status = 'paid' if session.payment_status == 'paid' else session.payment_status
                return PaymentVerifyResult(
                    success=session.payment_status == 'paid',
                    status=status,
                    transaction_id=session.payment_intent or transaction_id,
                    raw=dict(session),
                )

            intent = self.stripe.PaymentIntent.retrieve(transaction_id)
            status_map = {
                'succeeded': 'paid',
                'processing': 'processing',
                'requires_payment_method': 'pending',
                'requires_action': 'processing',
                'canceled': 'cancelled',
            }
            status = status_map.get(intent.status, intent.status)
            return PaymentVerifyResult(
                success=intent.status == 'succeeded',
                status=status,
                transaction_id=intent.id,
                raw=dict(intent),
            )
        except Exception as exc:
            logger.exception('Stripe verify failed')
            return PaymentVerifyResult(success=False, status='failed', message=str(exc))

    def refund(self, transaction_id: str, amount: Decimal, reason: str = '') -> RefundResult:
        if not self.is_configured():
            return RefundResult(success=False, message='Stripe not configured')

        try:
            refund = self.stripe.Refund.create(
                payment_intent=transaction_id,
                amount=int(amount * 100),
                reason='requested_by_customer' if reason else None,
                metadata={'reason': reason} if reason else None,
            )
            return RefundResult(success=True, refund_id=refund.id, raw=dict(refund))
        except Exception as exc:
            logger.exception('Stripe refund failed')
            return RefundResult(success=False, message=str(exc))

    def verify_webhook_signature(self, payload: bytes, signature: str) -> dict | None:
        if not settings.STRIPE_WEBHOOK_SECRET:
            return None
        try:
            event = self.stripe.Webhook.construct_event(
                payload, signature, settings.STRIPE_WEBHOOK_SECRET,
            )
            return event
        except Exception:
            logger.exception('Stripe webhook signature verification failed')
            return None
