from django.urls import path

from .views import (
    BlogPostDetailView,
    BlogPostListView,
    ContactCreateView,
    FAQListView,
    HelpArticleDetailView,
    HelpArticleListView,
    LegalPageView,
    SiteSettingsView,
)

urlpatterns = [
    path('settings/', SiteSettingsView.as_view(), name='content-settings'),
    path('faq/', FAQListView.as_view(), name='content-faq'),
    path('help/', HelpArticleListView.as_view(), name='content-help'),
    path('help/<slug:slug>/', HelpArticleDetailView.as_view(), name='content-help-detail'),
    path('blog/', BlogPostListView.as_view(), name='content-blog'),
    path('blog/<slug:slug>/', BlogPostDetailView.as_view(), name='content-blog-detail'),
    path('legal/<str:page>/', LegalPageView.as_view(), name='content-legal'),
    path('contact/', ContactCreateView.as_view(), name='content-contact'),
]
