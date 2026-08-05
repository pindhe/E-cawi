from django.urls import path

from .views import OrderCreateView, OrderHistoryView, OrderListView

urlpatterns = [
    path('', OrderListView.as_view(), name='order-list'),
    path('create/', OrderCreateView.as_view(), name='order-create'),
    path('history/', OrderHistoryView.as_view(), name='order-history'),
]
