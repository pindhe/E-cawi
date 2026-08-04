from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from accounts.models import User, OTPVerification, NewsletterSubscription
from campaigns.models import (
    Campaign, CampaignComment, CampaignDocument, CampaignImage,
    CampaignReport, CampaignUpdate, Category, FavoriteCampaign,
)
from donations.models import Donation
from notifications.models import Notification


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    list_display = ['email', 'full_name', 'role', 'status', 'is_verified', 'created_at']
    list_filter = ['role', 'status', 'is_verified']
    search_fields = ['email', 'first_name', 'last_name']
    ordering = ['-created_at']


admin.site.register(OTPVerification)
admin.site.register(NewsletterSubscription)
admin.site.register(Category)
admin.site.register(Campaign)
admin.site.register(CampaignImage)
admin.site.register(CampaignDocument)
admin.site.register(CampaignUpdate)
admin.site.register(CampaignComment)
admin.site.register(FavoriteCampaign)
admin.site.register(CampaignReport)
admin.site.register(Donation)
admin.site.register(Notification)
