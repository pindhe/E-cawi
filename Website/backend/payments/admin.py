from django.contrib import admin

from payments.models import AuditLog, Payment, PaymentAttempt, Refund, Transaction, WebhookLog


@admin.register(Payment)
class PaymentAdmin(admin.ModelAdmin):
    list_display = ['reference', 'provider', 'amount', 'status', 'email', 'created_at', 'paid_at']
    list_filter = ['provider', 'status', 'created_at']
    search_fields = ['reference', 'transaction_id', 'email', 'phone_number']
    readonly_fields = ['id', 'reference', 'created_at', 'updated_at', 'paid_at']


@admin.register(Refund)
class RefundAdmin(admin.ModelAdmin):
    list_display = ['id', 'payment', 'amount', 'status', 'created_at']
    list_filter = ['status']


@admin.register(WebhookLog)
class WebhookLogAdmin(admin.ModelAdmin):
    list_display = ['provider', 'event_type', 'event_id', 'is_valid', 'is_processed', 'created_at']
    list_filter = ['provider', 'is_processed']


admin.site.register(PaymentAttempt)
admin.site.register(Transaction)
admin.site.register(AuditLog)
