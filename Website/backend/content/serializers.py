from rest_framework import serializers

from .models import (
    BlogPost,
    ContactSubmission,
    FAQItem,
    HelpArticle,
    LegalSection,
    SiteSettings,
)


class SiteSettingsSerializer(serializers.ModelSerializer):
    class Meta:
        model = SiteSettings
        fields = [
            'support_email',
            'support_phone',
            'office_address',
            'office_label',
            'support_hours_weekdays',
            'support_hours_friday',
            'response_time',
            'privacy_updated',
            'terms_updated',
            'about_mission',
            'about_tagline',
            'facebook_url',
            'twitter_url',
            'instagram_url',
            'telegram_url',
            'inquiry_types',
        ]


class FAQItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = FAQItem
        fields = ['slug', 'question', 'answer']


class HelpArticleSerializer(serializers.ModelSerializer):
    class Meta:
        model = HelpArticle
        fields = [
            'slug',
            'title',
            'summary',
            'body',
            'tag',
            'icon',
            'link_href',
            'link_action',
        ]


class HelpArticleListSerializer(serializers.ModelSerializer):
    class Meta:
        model = HelpArticle
        fields = ['slug', 'title', 'summary', 'tag', 'icon', 'link_href', 'link_action']


class BlogPostListSerializer(serializers.ModelSerializer):
    read_time = serializers.SerializerMethodField()

    class Meta:
        model = BlogPost
        fields = [
            'slug',
            'title',
            'excerpt',
            'category',
            'cover_image',
            'featured',
            'published_at',
            'read_time',
        ]

    def get_read_time(self, obj):
        return f'{obj.read_time_minutes} min read'


class BlogPostDetailSerializer(serializers.ModelSerializer):
    read_time = serializers.SerializerMethodField()
    content_paragraphs = serializers.JSONField(source='content')

    class Meta:
        model = BlogPost
        fields = [
            'slug',
            'title',
            'excerpt',
            'category',
            'cover_image',
            'featured',
            'published_at',
            'read_time',
            'content_paragraphs',
        ]

    def get_read_time(self, obj):
        return f'{obj.read_time_minutes} min read'


class LegalSectionSerializer(serializers.ModelSerializer):
    id = serializers.CharField(source='section_id')

    class Meta:
        model = LegalSection
        fields = ['id', 'title', 'content']


class ContactSubmissionSerializer(serializers.ModelSerializer):
    class Meta:
        model = ContactSubmission
        fields = ['name', 'email', 'subject', 'message']

    def create(self, validated_data):
        return ContactSubmission.objects.create(**validated_data)
