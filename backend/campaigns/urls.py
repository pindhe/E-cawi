from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import CampaignViewSet, CategoryListView, GlobalSearchView

router = DefaultRouter()
router.register('', CampaignViewSet, basename='campaign')

urlpatterns = [
    path('categories/', CategoryListView.as_view(), name='categories'),
    path('search/', GlobalSearchView.as_view(), name='search'),
    path('', include(router.urls)),
]
