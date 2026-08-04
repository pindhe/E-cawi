from django.urls import path

from .views import MarkReadView, NotificationListView, UnreadCountView

urlpatterns = [
    path('', NotificationListView.as_view(), name='notifications'),
    path('unread-count/', UnreadCountView.as_view(), name='unread_count'),
    path('mark-read/', MarkReadView.as_view(), name='mark_all_read'),
    path('<int:pk>/read/', MarkReadView.as_view(), name='mark_read'),
]
