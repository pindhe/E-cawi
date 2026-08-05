from django.contrib import admin

from invoices.models import Invoice


@admin.register(Invoice)
class InvoiceAdmin(admin.ModelAdmin):
    list_display = ['invoice_number', 'customer_name', 'total', 'status', 'issued_at']
    list_filter = ['status']
    search_fields = ['invoice_number', 'customer_email']
