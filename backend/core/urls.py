from django.urls import path

from .views import (
    AdminCampaignListView,
    AdminDashboardView,
    AdminUserActionView,
    AdminUserListView,
    ExportExcelView,
    ExportPDFView,
)

urlpatterns = [
    path('dashboard/', AdminDashboardView.as_view(), name='admin_dashboard'),
    path('users/', AdminUserListView.as_view(), name='admin_users'),
    path('users/<int:pk>/action/', AdminUserActionView.as_view(), name='admin_user_action'),
    path('campaigns/', AdminCampaignListView.as_view(), name='admin_campaigns'),
    path('export/excel/', ExportExcelView.as_view(), name='export_excel'),
    path('export/pdf/', ExportPDFView.as_view(), name='export_pdf'),
]
