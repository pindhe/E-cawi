"""Base payment gateway adapter."""

from abc import ABC, abstractmethod
from dataclasses import dataclass
from decimal import Decimal
from typing import Any


@dataclass
class PaymentInitResult:
    success: bool
    client_secret: str = ''
    checkout_url: str = ''
    transaction_id: str = ''
    message: str = ''
    metadata: dict | None = None
    requires_action: bool = False


@dataclass
class PaymentVerifyResult:
    success: bool
    status: str
    transaction_id: str = ''
    message: str = ''
    raw: dict | None = None


@dataclass
class RefundResult:
    success: bool
    refund_id: str = ''
    message: str = ''
    raw: dict | None = None


class BasePaymentGateway(ABC):
    provider: str

    @abstractmethod
    def initiate(
        self,
        amount: Decimal,
        currency: str,
        reference: str,
        phone: str = '',
        email: str = '',
        metadata: dict | None = None,
    ) -> PaymentInitResult:
        ...

    @abstractmethod
    def verify(self, transaction_id: str) -> PaymentVerifyResult:
        ...

    def refund(self, transaction_id: str, amount: Decimal, reason: str = '') -> RefundResult:
        return RefundResult(success=False, message='Refund not supported for this provider')
