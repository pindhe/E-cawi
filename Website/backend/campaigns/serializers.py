from django.contrib.auth import get_user_model
from rest_framework import serializers
from accounts.serializers import UserPublicSerializer
from .models import (
    Campaign, CampaignComment, CampaignDocument, CampaignImage,
    CampaignReport, CampaignUpdate, Category, FavoriteCampaign,
)

User = get_user_model()


class CampaignOwnerSerializer(serializers.ModelSerializer):
    full_name = serializers.ReadOnlyField()
    campaign_count = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ['id', 'full_name', 'avatar', 'city', 'bio', 'is_verified', 'created_at', 'campaign_count']

    def get_campaign_count(self, obj):
        return obj.campaigns.filter(status=Campaign.Status.APPROVED).count()


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ['id', 'name', 'name_so', 'slug', 'icon', 'description']


class CampaignImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = CampaignImage
        fields = ['id', 'image', 'caption', 'order']


class CampaignDocumentSerializer(serializers.ModelSerializer):
    class Meta:
        model = CampaignDocument
        fields = ['id', 'file', 'title', 'uploaded_at']


class CampaignUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = CampaignUpdate
        fields = ['id', 'title', 'content', 'created_at']


class CampaignCommentSerializer(serializers.ModelSerializer):
    user = UserPublicSerializer(read_only=True)

    class Meta:
        model = CampaignComment
        fields = ['id', 'user', 'content', 'created_at']
        read_only_fields = ['user']


class CampaignListSerializer(serializers.ModelSerializer):
    category = CategorySerializer(read_only=True)
    owner = UserPublicSerializer(read_only=True)
    progress_percentage = serializers.ReadOnlyField()
    remaining_amount = serializers.ReadOnlyField()
    days_left = serializers.ReadOnlyField()
    is_expired = serializers.ReadOnlyField(source='is_past_deadline')
    is_in_grace_period = serializers.ReadOnlyField()
    grace_days_remaining = serializers.ReadOnlyField()
    is_favorited = serializers.SerializerMethodField()

    class Meta:
        model = Campaign
        fields = [
            'id', 'title', 'slug', 'description', 'category', 'owner',
            'goal_amount', 'raised_amount', 'remaining_amount', 'progress_percentage',
            'deadline', 'days_left', 'location', 'city', 'cover_image',
            'status', 'is_verified', 'is_emergency', 'is_featured',
            'donor_count', 'created_at', 'is_favorited',
            'is_expired', 'is_in_grace_period', 'grace_days_remaining',
        ]

    def get_is_favorited(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return FavoriteCampaign.objects.filter(user=request.user, campaign=obj).exists()
        return False


class CampaignDetailSerializer(CampaignListSerializer):
    owner = CampaignOwnerSerializer(read_only=True)
    gallery = CampaignImageSerializer(many=True, read_only=True)
    documents = CampaignDocumentSerializer(many=True, read_only=True)
    updates = CampaignUpdateSerializer(many=True, read_only=True)
    comments = CampaignCommentSerializer(many=True, read_only=True)

    class Meta(CampaignListSerializer.Meta):
        fields = CampaignListSerializer.Meta.fields + [
            'story', 'gallery', 'documents', 'updates', 'comments',
            'phone_number', 'zaad_number', 'edahab_number', 'bank_account',
            'national_id', 'hospital_letter', 'view_count', 'updated_at',
        ]


class CampaignCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Campaign
        fields = [
            'title', 'category', 'goal_amount', 'deadline', 'location', 'city',
            'description', 'story', 'cover_image', 'phone_number',
            'zaad_number', 'edahab_number', 'bank_account',
            'national_id', 'hospital_letter', 'is_emergency',
        ]

    def validate_deadline(self, value):
        from django.utils import timezone
        if value < timezone.now().date():
            raise serializers.ValidationError('Deadline cannot be in the past.')
        return value

    def create(self, validated_data):
        validated_data['owner'] = self.context['request'].user
        return super().create(validated_data)


class CampaignReportSerializer(serializers.ModelSerializer):
    class Meta:
        model = CampaignReport
        fields = ['reason']
        read_only_fields = ['reporter']

    def create(self, validated_data):
        validated_data['reporter'] = self.context['request'].user
        validated_data['campaign_id'] = self.context['campaign_id']
        return super().create(validated_data)
