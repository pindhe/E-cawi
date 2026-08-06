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
    customer_name = serializers.CharField(max_length=255, required=False, allow_blank=True)
    customer_email = serializers.EmailField(required=False, allow_blank=True)
    customer_phone = serializers.CharField(max_length=30, required=False, allow_blank=True)
    transfer_reference = serializers.CharField(max_length=100, required=False, allow_blank=True)
    success_url = serializers.URLField(required=False, allow_blank=True)
    cancel_url = serializers.URLField(required=False, allow_blank=True)
    use_payment_gateway = serializers.BooleanField(default=True, write_only=True)

    class Meta:
        model = Donation
        fields = [
            'campaign_id', 'amount', 'payment_method', 'is_anonymous', 'message',
            'customer_name', 'customer_email', 'customer_phone', 'transfer_reference',
            'success_url', 'cancel_url', 'use_payment_gateway',
        ]

    def validate_amount(self, value):
        if value <= 0:
            raise serializers.ValidationError('Amount must be greater than zero.')
        return value

    def create(self, validated_data):
        use_gateway = validated_data.pop('use_payment_gateway', True)
        customer_name = validated_data.pop('customer_name', '')
        customer_email = validated_data.pop('customer_email', '')
        customer_phone = validated_data.pop('customer_phone', '')
        transfer_reference = validated_data.pop('transfer_reference', '')
        success_url = validated_data.pop('success_url', '')
        cancel_url = validated_data.pop('cancel_url', '')
        campaign_id = validated_data.pop('campaign_id')
        payment_method = validated_data['payment_method']

        request = self.context['request']
        user = request.user if request.user.is_authenticated else None

        if not customer_name:
            if user:
                customer_name = user.get_full_name() or user.email
            else:
                customer_name = 'Guest Donor'
        if not customer_email and user:
            customer_email = user.email

        if use_gateway:
            from payments.services.payment_processor import create_checkout
            result = create_checkout(
                campaign_id=campaign_id,
                amount=validated_data['amount'],
                provider=payment_method,
                customer_name=customer_name,
                customer_email=customer_email or 'guest@caawi.so',
                customer_phone=customer_phone,
                is_anonymous=validated_data.get('is_anonymous', False),
                message=validated_data.get('message', ''),
                transfer_reference=transfer_reference,
                user=user,
                success_url=success_url,
                cancel_url=cancel_url,
            )
            if result.get('status') == 'failed':
                raise serializers.ValidationError({'detail': result.get('message', 'Payment failed')})

            donation = Donation.objects.get(pk=result['donation_id'])
            donation._payment_result = result
            return donation

        from campaigns.models import Campaign
        from campaigns.expiry import accepts_donations
        campaign = Campaign.objects.get(pk=campaign_id, status='approved')
        if not accepts_donations(campaign):
            raise serializers.ValidationError('This campaign is no longer accepting donations.')
        return Donation.objects.create(
            campaign=campaign,
            donor=user,
            status=Donation.Status.PENDING,
            donor_name=customer_name,
            donor_email=customer_email,
            donor_phone=customer_phone,
            transaction_ref=transfer_reference,
            **validated_data,
        )
