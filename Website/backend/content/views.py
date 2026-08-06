from collections import OrderedDict

from django.shortcuts import get_object_or_404
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import BlogPost, FAQItem, HelpArticle, LegalSection, SiteSettings
from .serializers import (
    BlogPostDetailSerializer,
    BlogPostListSerializer,
    ContactSubmissionSerializer,
    HelpArticleListSerializer,
    HelpArticleSerializer,
    LegalSectionSerializer,
    SiteSettingsSerializer,
)


class SiteSettingsView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        settings_obj = SiteSettings.load()
        return Response(SiteSettingsSerializer(settings_obj).data)


class FAQListView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        items = FAQItem.objects.filter(is_published=True).order_by('category_order', 'sort_order')
        categories = OrderedDict()
        for item in items:
            if item.category_slug not in categories:
                categories[item.category_slug] = {
                    'id': item.category_slug,
                    'title': item.category_title,
                    'items': [],
                }
            categories[item.category_slug]['items'].append({
                'id': item.slug,
                'question': item.question,
                'answer': item.answer,
            })
        return Response(list(categories.values()))


class HelpArticleListView(generics.ListAPIView):
    serializer_class = HelpArticleListSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        return HelpArticle.objects.filter(is_published=True)


class HelpArticleDetailView(generics.RetrieveAPIView):
    serializer_class = HelpArticleSerializer
    permission_classes = [permissions.AllowAny]
    lookup_field = 'slug'

    def get_queryset(self):
        return HelpArticle.objects.filter(is_published=True)


class BlogPostListView(generics.ListAPIView):
    serializer_class = BlogPostListSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        qs = BlogPost.objects.filter(is_published=True)
        category = self.request.query_params.get('category')
        if category and category.lower() != 'all':
            qs = qs.filter(category__iexact=category)
        return qs


class BlogPostDetailView(generics.RetrieveAPIView):
    serializer_class = BlogPostDetailSerializer
    permission_classes = [permissions.AllowAny]
    lookup_field = 'slug'

    def get_queryset(self):
        return BlogPost.objects.filter(is_published=True)


class LegalPageView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request, page):
        if page not in ('privacy', 'terms'):
            return Response({'detail': 'Not found.'}, status=status.HTTP_404_NOT_FOUND)
        sections = LegalSection.objects.filter(page=page).order_by('sort_order')
        settings_obj = SiteSettings.load()
        updated = settings_obj.privacy_updated if page == 'privacy' else settings_obj.terms_updated
        return Response({
            'page': page,
            'last_updated': updated,
            'sections': LegalSectionSerializer(sections, many=True).data,
        })


class ContactCreateView(generics.CreateAPIView):
    serializer_class = ContactSubmissionSerializer
    permission_classes = [permissions.AllowAny]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        submission = serializer.save()

        try:
            from content.services import handle_contact_submission
            handle_contact_submission(submission)
        except Exception:
            import logging
            logging.getLogger(__name__).exception('Contact email notification failed')

        return Response(
            {
                'message': (
                    'Thank you! Your message has been received. '
                    'A confirmation was sent to your email — we will respond within 24 hours.'
                ),
            },
            status=status.HTTP_201_CREATED,
        )
