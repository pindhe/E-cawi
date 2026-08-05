from django.contrib import admin

from subscriptions.models import Subscription


@admin.register(Subscription)
class SubscriptionAdmin(admin.ModelAdmin):
    list_display = ['user', 'product', 'status', 'amount', 'interval', 'created_at']
    list_filter = ['status', 'interval']
