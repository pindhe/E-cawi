from django.urls import path

from .views import (
    CampaignDonationsView,
    DonationCreateView,
    DonationHistoryView,
    ReceiptDownloadView,
    ReceiptView,
    TopDonorsView,
)

urlpatterns = [
    path('', DonationCreateView.as_view(), name='donation_create'),
    path('history/', DonationHistoryView.as_view(), name='donation_history'),
    path('campaign/<slug:slug>/', CampaignDonationsView.as_view(), name='campaign_donations'),
    path('campaign/<slug:slug>/top-donors/', TopDonorsView.as_view(), name='top_donors'),
    path('receipt/<str:receipt_number>/', ReceiptView.as_view(), name='receipt'),
    path('receipt/<str:receipt_number>/download/', ReceiptDownloadView.as_view(), name='receipt_download'),
]
