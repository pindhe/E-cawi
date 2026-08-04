from django.conf import settings
from django.db import models


class Notification(models.Model):
    class Type(models.TextChoices):
        CAMPAIGN_APPROVED = 'campaign_approved', 'Campaign Approved'
        CAMPAIGN_REJECTED = 'campaign_rejected', 'Campaign Rejected'
        DONATION_RECEIVED = 'donation_received', 'Donation Received'
        GOAL_REACHED = 'goal_reached', 'Goal Reached'
        CAMPAIGN_CLOSED = 'campaign_closed', 'Campaign Closed'
        GENERAL = 'general', 'General'

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='notifications'
    )
    type = models.CharField(max_length=30, choices=Type.choices, default=Type.GENERAL)
    title = models.CharField(max_length=200)
    message = models.TextField()
    link = models.CharField(max_length=500, blank=True)
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f'{self.user.email} - {self.title}'
