from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import CampaignViewSet, CategoryListView, GlobalSearchView, PublicStatsView

router = DefaultRouter()
router.register('', CampaignViewSet, basename='campaign')

urlpatterns = [
    path('categories/', CategoryListView.as_view(), name='categories'),
    path('stats/', PublicStatsView.as_view(), name='public-stats'),
    path('search/', GlobalSearchView.as_view(), name='search'),
    path('', include(router.urls)),
]
