import uuid

from django.conf import settings
from django.db import models


class Donation(models.Model):
    class PaymentMethod(models.TextChoices):
        ZAAD = 'zaad', 'ZAAD'
        EDAHAB = 'edahab', 'eDahab'
        PREMIER = 'premier', 'Premier Wallet'
        BANK = 'bank', 'Bank Transfer'

    class Status(models.TextChoices):
        PENDING = 'pending', 'Pending'
        COMPLETED = 'completed', 'Completed'
        FAILED = 'failed', 'Failed'
        REFUNDED = 'refunded', 'Refunded'

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    campaign = models.ForeignKey(
        'campaigns.Campaign', on_delete=models.CASCADE, related_name='donations'
    )
    donor = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True,
        related_name='donations'
    )
    amount = models.DecimalField(max_digits=12, decimal_places=2)
    payment_method = models.CharField(max_length=20, choices=PaymentMethod.choices)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.COMPLETED)
    is_anonymous = models.BooleanField(default=False)
    message = models.TextField(blank=True)
    receipt_number = models.CharField(max_length=50, unique=True, blank=True)
    transaction_ref = models.CharField(max_length=100, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def save(self, *args, **kwargs):
        if not self.receipt_number:
            import random
            import string
            self.receipt_number = 'CAW-' + ''.join(
                random.choices(string.ascii_uppercase + string.digits, k=10)
            )
        super().save(*args, **kwargs)

    @property
    def donor_display_name(self):
        if self.is_anonymous:
            return 'Anonymous Donor'
        if self.donor:
            return self.donor.full_name
        return 'Guest Donor'
