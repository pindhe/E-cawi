from datetime import date, timedelta
from unittest.mock import Mock

from django.test import SimpleTestCase

from campaigns.expiry import (
    GRACE_DAYS,
    accepts_donations,
    grace_days_remaining,
    grace_end_date,
    is_in_grace_period,
    is_past_deadline,
    is_publicly_visible,
)


def campaign(deadline, status='approved'):
    return Mock(deadline=deadline, status=status)


class CampaignExpiryTests(SimpleTestCase):
    def test_grace_end_date(self):
        deadline = date(2026, 7, 31)
        self.assertEqual(grace_end_date(deadline), date(2026, 8, 1))

    def test_on_deadline_day_still_accepts_donations(self):
        deadline = date(2026, 7, 31)
        c = campaign(deadline)
        self.assertTrue(accepts_donations(c, on_date=deadline))
        self.assertFalse(is_past_deadline(c, on_date=deadline))

    def test_first_day_after_deadline_is_grace(self):
        deadline = date(2026, 7, 31)
        grace_day = deadline + timedelta(days=1)
        c = campaign(deadline)
        self.assertTrue(is_past_deadline(c, on_date=grace_day))
        self.assertTrue(is_in_grace_period(c, on_date=grace_day))
        self.assertTrue(is_publicly_visible(c, on_date=grace_day))
        self.assertFalse(accepts_donations(c, on_date=grace_day))
        self.assertEqual(grace_days_remaining(c, on_date=grace_day), 0)

    def test_hidden_after_grace(self):
        deadline = date(2026, 7, 31)
        hidden_day = deadline + timedelta(days=GRACE_DAYS + 1)
        c = campaign(deadline)
        self.assertFalse(is_publicly_visible(c, on_date=hidden_day))
        self.assertFalse(is_in_grace_period(c, on_date=hidden_day))
