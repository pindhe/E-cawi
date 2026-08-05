from django.urls import path

from .views import InvoiceDownloadView, InvoiceListView

urlpatterns = [
    path('', InvoiceListView.as_view(), name='invoice-list'),
    path('download/<str:invoice_number>/', InvoiceDownloadView.as_view(), name='invoice-download'),
]
