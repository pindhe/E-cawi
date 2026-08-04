from rest_framework import serializers
from accounts.serializers import UserPublicSerializer
from campaigns.serializers import CampaignListSerializer
from .models import Donation


class DonationSerializer(serializers.ModelSerializer):
    donor_display_name = serializers.ReadOnlyField()
    campaign = CampaignListSerializer(read_only=True)
    donor = UserPublicSerializer(read_only=True)

    class Meta:
        model = Donation
        fields = [
            'id', 'campaign', 'donor', 'donor_display_name', 'amount',
            'payment_method', 'status', 'is_anonymous', 'message',
            'receipt_number', 'created_at',
        ]


class DonationCreateSerializer(serializers.ModelSerializer):
    campaign_id = serializers.IntegerField(write_only=True)

    class Meta:
        model = Donation
        fields = [
            'campaign_id', 'amount', 'payment_method', 'is_anonymous', 'message',
        ]

    def validate_amount(self, value):
        if value <= 0:
            raise serializers.ValidationError('Amount must be greater than zero.')
        return value

    def create(self, validated_data):
        from campaigns.models import Campaign
        from django.db.models import F

        campaign_id = validated_data.pop('campaign_id')
        campaign = Campaign.objects.get(pk=campaign_id, status='approved')
        user = self.context['request'].user if self.context['request'].user.is_authenticated else None

        donation = Donation.objects.create(
            campaign=campaign, donor=user, status='completed', **validated_data
        )

        Campaign.objects.filter(pk=campaign.pk).update(
            raised_amount=F('raised_amount') + donation.amount,
            donor_count=F('donor_count') + 1,
        )
        campaign.refresh_from_db()

        from notifications.services import notify_donation_received, notify_goal_reached
        notify_donation_received(donation)
        if campaign.raised_amount >= campaign.goal_amount:
            notify_goal_reached(campaign)

        return donation
