from campaigns.models import Campaign
from donations.models import Donation
from notifications.models import Notification


def notify_campaign_approved(campaign):
    Notification.objects.create(
        user=campaign.owner,
        type=Notification.Type.CAMPAIGN_APPROVED,
        title='Campaign Approved!',
        message=f'Your campaign "{campaign.title}" has been approved and is now live.',
        link=f'/campaigns/{campaign.slug}',
    )


def notify_campaign_rejected(campaign, reason=''):
    message = f'Your campaign "{campaign.title}" was not approved.'
    if reason:
        message += f' Reason: {reason}'
    Notification.objects.create(
        user=campaign.owner,
        type=Notification.Type.CAMPAIGN_REJECTED,
        title='Campaign Not Approved',
        message=message,
        link='/my-campaigns',
    )


def notify_admins_new_campaign(campaign):
    from django.contrib.auth import get_user_model

    User = get_user_model()
    for admin in User.objects.filter(role='admin', is_active=True):
        Notification.objects.create(
            user=admin,
            type=Notification.Type.GENERAL,
            title='New Campaign Submitted',
            message=f'"{campaign.title}" by {campaign.owner.full_name} is waiting for admin approval.',
            link='/admin/campaigns',
        )


def notify_donation_received(donation):
    Notification.objects.create(
        user=donation.campaign.owner,
        type=Notification.Type.DONATION_RECEIVED,
        title='New Donation Received!',
        message=f'You received ${donation.amount} for "{donation.campaign.title}".',
        link=f'/campaigns/{donation.campaign.slug}',
    )


def notify_goal_reached(campaign):
    Notification.objects.create(
        user=campaign.owner,
        type=Notification.Type.GOAL_REACHED,
        title='Goal Reached! 🎉',
        message=f'Congratulations! Your campaign "{campaign.title}" has reached its goal.',
        link=f'/campaigns/{campaign.slug}',
    )


def notify_campaign_closed(campaign):
    Notification.objects.create(
        user=campaign.owner,
        type=Notification.Type.CAMPAIGN_CLOSED,
        title='Campaign Closed',
        message=f'Your campaign "{campaign.title}" has been closed.',
        link='/my-campaigns',
    )
