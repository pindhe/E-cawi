from django.core.management.base import BaseCommand

from campaigns.expiry import close_campaigns_past_grace


class Command(BaseCommand):
    help = 'Close approved campaigns that are past the post-deadline grace period.'

    def handle(self, *args, **options):
        count = close_campaigns_past_grace()
        self.stdout.write(self.style.SUCCESS(f'Closed {count} expired campaign(s).'))
