"""Campaign deadline expiry: 1-day public grace period, then auto-close and hide."""

from datetime import date, timedelta

from django.utils import timezone

from campaigns.models import Campaign

# Days after deadline the campaign stays publicly visible with an "expired" notice.
GRACE_DAYS = 1


def today() -> date:
    return timezone.now().date()


def grace_end_date(deadline: date) -> date:
    """Last calendar day the campaign remains publicly visible after the deadline."""
    return deadline + timedelta(days=GRACE_DAYS)


def is_past_deadline(campaign: Campaign, on_date=None) -> bool:
    on_date = on_date or today()
    return on_date > campaign.deadline


def is_in_grace_period(campaign: Campaign, on_date=None) -> bool:
    """True on days after deadline through the grace window (inclusive)."""
    on_date = on_date or today()
    return campaign.deadline < on_date <= grace_end_date(campaign.deadline)


def is_publicly_visible(campaign: Campaign, on_date=None) -> bool:
    """Approved campaigns visible on listings/detail until grace ends."""
    on_date = on_date or today()
    if campaign.status != Campaign.Status.APPROVED:
        return False
    return on_date <= grace_end_date(campaign.deadline)


def grace_days_remaining(campaign: Campaign, on_date=None) -> int:
    """Days left before removal from public view (0 on the last grace day)."""
    on_date = on_date or today()
    if not is_in_grace_period(campaign, on_date):
        return 0
    return max(0, (grace_end_date(campaign.deadline) - on_date).days)


def accepts_donations(campaign: Campaign, on_date=None) -> bool:
    on_date = on_date or today()
    return (
        campaign.status == Campaign.Status.APPROVED
        and on_date <= campaign.deadline
    )


def close_campaigns_past_grace() -> int:
    """Mark approved campaigns past the grace window as closed. Returns count updated."""
    cutoff = today() - timedelta(days=GRACE_DAYS)
    return Campaign.objects.filter(
        status=Campaign.Status.APPROVED,
        deadline__lt=cutoff,
    ).update(status=Campaign.Status.CLOSED)


def filter_publicly_visible(queryset, on_date=None):
    """Filter queryset to campaigns still within the public grace window."""
    on_date = on_date or today()
    min_deadline = on_date - timedelta(days=GRACE_DAYS)
    return queryset.filter(
        status=Campaign.Status.APPROVED,
        deadline__gte=min_deadline,
    )
