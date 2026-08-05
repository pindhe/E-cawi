"""Dahabshiil eDahab mobile money gateway integration."""

import hashlib
import logging
import uuid
from decimal import Decimal

import requests
from django.conf import settings

from .base import BasePaymentGateway, PaymentInitResult, PaymentVerifyResult, RefundResult

logger = logging.getLogger(__name__)


class EdahabGateway(BasePaymentGateway):
    provider = 'edahab'

    def __init__(self):
        self.api_url = settings.EDAHAB_API_URL.rstrip('/')
        self.merchant_id = settings.EDAHAB_MERCHANT_ID
        self.api_key = settings.EDAHAB_API_KEY
        self.api_secret = settings.EDAHAB_API_SECRET
        self.callback_url = settings.EDAHAB_CALLBACK_URL

    def is_configured(self) -> bool:
        return bool(self.api_url and self.merchant_id and self.api_key)

    def _sign(self, payload: dict) -> str:
        data = ''.join(str(payload[k]) for k in sorted(payload))
        return hashlib.sha256(f'{data}{self.api_secret}'.encode()).hexdigest()

    def _sandbox_initiate(
        self, amount: Decimal, reference: str, phone: str, metadata: dict | None,
    ) -> PaymentInitResult:
        txn_id = f'EDH-SBX-{uuid.uuid4().hex[:12].upper()}'
        return PaymentInitResult(
            success=True,
            transaction_id=txn_id,
            message='eDahab payment request sent. Approve via USSD or app.',
            requires_action=True,
            metadata={
                'sandbox': True,
                'phone': phone,
                'reference': reference,
                'amount': str(amount),
                **(metadata or {}),
            },
        )

    def initiate(
        self,
        amount: Decimal,
        currency: str,
        reference: str,
        phone: str = '',
        email: str = '',
        metadata: dict | None = None,
    ) -> PaymentInitResult:
        if not phone:
            return PaymentInitResult(success=False, message='Phone number is required for eDahab.')

        if settings.PAYMENT_SANDBOX_MODE or not self.is_configured():
            return self._sandbox_initiate(amount, reference, phone, metadata)

        payload = {
            'merchant_id': self.merchant_id,
            'amount': str(amount),
            'currency': currency,
            'reference': reference,
            'phone': phone.replace(' ', ''),
            'callback_url': self.callback_url,
            'description': metadata.get('description', 'ilacaawi Donation') if metadata else 'ilacaawi Donation',
        }
        payload['signature'] = self._sign(payload)

        try:
            response = requests.post(
                f'{self.api_url}/api/v1/payments',
                json=payload,
                headers={'X-API-Key': self.api_key, 'Content-Type': 'application/json'},
                timeout=30,
            )
            data = response.json()
            if response.ok and data.get('status') in ('pending', 'success', 'processing'):
                return PaymentInitResult(
                    success=True,
                    transaction_id=data.get('transaction_id', ''),
                    message=data.get('message', 'Payment initiated.'),
                    requires_action=True,
                    metadata=data,
                )
            return PaymentInitResult(
                success=False,
                message=data.get('message', 'eDahab payment initiation failed'),
                metadata=data,
            )
        except Exception as exc:
            logger.exception('eDahab initiate failed')
            return PaymentInitResult(success=False, message=str(exc))

    def verify(self, transaction_id: str) -> PaymentVerifyResult:
        if settings.PAYMENT_SANDBOX_MODE or not self.is_configured():
            if transaction_id.startswith('EDH-SBX-'):
                return PaymentVerifyResult(
                    success=True,
                    status='paid',
                    transaction_id=transaction_id,
                    message='Sandbox payment verified',
                )
            return PaymentVerifyResult(success=False, status='pending', message='Awaiting confirmation')

        try:
            response = requests.get(
                f'{self.api_url}/api/v1/payments/{transaction_id}',
                headers={'X-API-Key': self.api_key},
                timeout=30,
            )
            data = response.json()
            status_map = {'success': 'paid', 'failed': 'failed', 'pending': 'pending'}
            status = status_map.get(data.get('status', ''), data.get('status', 'pending'))
            return PaymentVerifyResult(
                success=status == 'paid',
                status=status,
                transaction_id=transaction_id,
                raw=data,
            )
        except Exception as exc:
            logger.exception('eDahab verify failed')
            return PaymentVerifyResult(success=False, status='failed', message=str(exc))

    def refund(self, transaction_id: str, amount: Decimal, reason: str = '') -> RefundResult:
        if settings.PAYMENT_SANDBOX_MODE or not self.is_configured():
            return RefundResult(success=True, refund_id=f'EDH-RFD-{uuid.uuid4().hex[:8]}')

        payload = {
            'transaction_id': transaction_id,
            'amount': str(amount),
            'reason': reason,
        }
        payload['signature'] = self._sign(payload)
        try:
            response = requests.post(
                f'{self.api_url}/api/v1/refunds',
                json=payload,
                headers={'X-API-Key': self.api_key},
                timeout=30,
            )
            data = response.json()
            if response.ok:
                return RefundResult(success=True, refund_id=data.get('refund_id', ''), raw=data)
            return RefundResult(success=False, message=data.get('message', 'Refund failed'))
        except Exception as exc:
            logger.exception('eDahab refund failed')
            return RefundResult(success=False, message=str(exc))
