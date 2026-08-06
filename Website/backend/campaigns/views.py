import os

from django.db.models import Q, Sum
from django_filters import rest_framework as filters
from rest_framework import generics, permissions, status, viewsets
from rest_framework.views import APIView
from rest_framework.decorators import action
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.response import Response

from core.permissions import IsAdmin, IsCampaignOwnerOrReadOnly
from .expiry import close_campaigns_past_grace, filter_publicly_visible, is_publicly_visible
from .models import (
    Campaign, CampaignComment, CampaignDocument, CampaignImage,
    CampaignReport, CampaignUpdate, Category, FavoriteCampaign,
)
from .serializers import (
    CampaignCommentSerializer,
    CampaignCreateSerializer,
    CampaignDetailSerializer,
    CampaignDocumentSerializer,
    CampaignImageSerializer,
    CampaignListSerializer,
    CampaignReportSerializer,
    CampaignUpdateSerializer,
    CategorySerializer,
)


class CategoryListView(generics.ListAPIView):
    queryset = Category.objects.filter(is_active=True)
    serializer_class = CategorySerializer
    permission_classes = [permissions.AllowAny]
    pagination_class = None


class CampaignFilter(filters.FilterSet):
    category = filters.CharFilter(field_name='category__slug')
    city = filters.CharFilter(field_name='city', lookup_expr='icontains')
    min_amount = filters.NumberFilter(field_name='goal_amount', lookup_expr='gte')
    max_amount = filters.NumberFilter(field_name='goal_amount', lookup_expr='lte')
    verified = filters.BooleanFilter(field_name='is_verified')
    emergency = filters.BooleanFilter(field_name='is_emergency')
    featured = filters.BooleanFilter(field_name='is_featured')

    class Meta:
        model = Campaign
        fields = ['category', 'city', 'verified', 'emergency', 'featured']


class CampaignViewSet(viewsets.ModelViewSet):
    lookup_field = 'slug'
    filterset_class = CampaignFilter
    search_fields = ['title', 'description', 'story', 'location', 'city']
    ordering_fields = ['created_at', 'raised_amount', 'donor_count', 'deadline']
    ordering = ['-created_at']
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def get_queryset(self):
        close_campaigns_past_grace()
        qs = Campaign.objects.select_related('category', 'owner').prefetch_related('gallery')
        user = self.request.user
        is_admin = user.is_authenticated and getattr(user, 'role', None) == 'admin'

        if self.action == 'list':
            qs = filter_publicly_visible(qs)
            section = self.request.query_params.get('section')
            if section == 'featured':
                qs = qs.filter(is_featured=True)
            elif section == 'trending':
                qs = qs.order_by('-donor_count', '-raised_amount')
            elif section == 'newest':
                qs = qs.order_by('-created_at')
            elif section == 'verified':
                qs = qs.filter(is_verified=True)
            elif section == 'emergency':
                qs = qs.filter(is_emergency=True)
        elif self.action == 'retrieve':
            if is_admin:
                return qs
            if user.is_authenticated:
                qs = qs.filter(Q(status=Campaign.Status.APPROVED) | Q(owner=user))
            else:
                qs = qs.filter(status=Campaign.Status.APPROVED)
        elif self.action == 'my_campaigns':
            pass
        elif not is_admin:
            if user.is_authenticated:
                qs = qs.filter(
                    Q(status=Campaign.Status.APPROVED) |
                    Q(owner=user)
                )
            else:
                qs = qs.filter(status=Campaign.Status.APPROVED)
        return qs

    def get_object(self):
        obj = super().get_object()
        user = self.request.user
        is_admin = user.is_authenticated and getattr(user, 'role', None) == 'admin'
        is_owner = user.is_authenticated and obj.owner_id == user.id
        if self.action == 'retrieve' and not is_admin and not is_owner:
            if not is_publicly_visible(obj):
                from rest_framework.exceptions import NotFound
                raise NotFound('Campaign not found.')
        return obj

    def get_serializer_class(self):
        if self.action == 'retrieve':
            return CampaignDetailSerializer
        if self.action in ['create', 'update', 'partial_update']:
            return CampaignCreateSerializer
        return CampaignListSerializer

    def get_permissions(self):
        if self.action in ['create']:
            return [permissions.IsAuthenticated()]
        if self.action in ['update', 'partial_update', 'destroy']:
            return [IsCampaignOwnerOrReadOnly()]
        if self.action in ['approve', 'reject', 'set_status']:
            return [IsAdmin()]
        return [permissions.AllowAny()]

    def perform_create(self, serializer):
        campaign = serializer.save(status=Campaign.Status.PENDING)
        from notifications.services import notify_admins_new_campaign
        notify_admins_new_campaign(campaign)

    def retrieve(self, request, *args, **kwargs):
        instance = self.get_object()
        instance.view_count += 1
        instance.save(update_fields=['view_count'])
        serializer = self.get_serializer(instance)
        return Response(serializer.data)

    @action(detail=False, methods=['get'], permission_classes=[permissions.IsAuthenticated])
    def my_campaigns(self, request):
        qs = Campaign.objects.filter(owner=request.user).select_related('category', 'owner')
        page = self.paginate_queryset(qs)
        serializer = CampaignListSerializer(page, many=True, context={'request': request})
        return self.get_paginated_response(serializer.data)

    @action(detail=True, methods=['post'], permission_classes=[permissions.IsAuthenticated])
    def favorite(self, request, slug=None):
        campaign = self.get_object()
        fav, created = FavoriteCampaign.objects.get_or_create(user=request.user, campaign=campaign)
        if not created:
            fav.delete()
            return Response({'favorited': False})
        return Response({'favorited': True})

    @action(detail=False, methods=['get'], permission_classes=[permissions.IsAuthenticated])
    def favorites(self, request):
        ids = FavoriteCampaign.objects.filter(user=request.user).values_list('campaign_id', flat=True)
        qs = filter_publicly_visible(Campaign.objects.filter(id__in=ids))
        page = self.paginate_queryset(qs)
        serializer = CampaignListSerializer(page, many=True, context={'request': request})
        return self.get_paginated_response(serializer.data)

    @action(detail=True, methods=['post'], permission_classes=[permissions.IsAuthenticated])
    def comment(self, request, slug=None):
        campaign = self.get_object()
        serializer = CampaignCommentSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save(user=request.user, campaign=campaign)
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['post'], permission_classes=[permissions.IsAuthenticated])
    def report(self, request, slug=None):
        campaign = self.get_object()
        serializer = CampaignReportSerializer(
            data=request.data, context={'request': request, 'campaign_id': campaign.id}
        )
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response({'message': 'Report submitted.'}, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['post'], permission_classes=[IsAdmin])
    def approve(self, request, slug=None):
        campaign = self.get_object()
        campaign.status = Campaign.Status.APPROVED
        campaign.save()
        from notifications.services import notify_campaign_approved
        notify_campaign_approved(campaign)
        return Response({'message': 'Campaign approved.'})

    @action(detail=True, methods=['post'], permission_classes=[IsAdmin])
    def reject(self, request, slug=None):
        campaign = self.get_object()
        reason = request.data.get('reason', '')
        campaign.status = Campaign.Status.REJECTED
        campaign.rejection_reason = reason
        campaign.save()
        from notifications.services import notify_campaign_rejected
        notify_campaign_rejected(campaign, reason)
        return Response({'message': 'Campaign rejected.'})

    @action(detail=True, methods=['post'], permission_classes=[IsAdmin], url_path='set-status')
    def set_status(self, request, slug=None):
        campaign = self.get_object()
        status_value = request.data.get('status')
        valid_statuses = {choice.value for choice in Campaign.Status}
        if status_value not in valid_statuses:
            return Response({'detail': 'Invalid status.'}, status=status.HTTP_400_BAD_REQUEST)
        previous_status = campaign.status
        campaign.status = status_value
        if status_value == Campaign.Status.REJECTED:
            reason = request.data.get('reason', '')
            campaign.rejection_reason = reason
        else:
            campaign.rejection_reason = ''
        campaign.save()
        from notifications.services import (
            notify_campaign_approved,
            notify_campaign_rejected,
        )
        if status_value == Campaign.Status.APPROVED and previous_status != Campaign.Status.APPROVED:
            notify_campaign_approved(campaign)
        elif status_value == Campaign.Status.REJECTED and previous_status != Campaign.Status.REJECTED:
            notify_campaign_rejected(campaign, request.data.get('reason', ''))
        return Response({'message': 'Status updated.', 'status': campaign.status})

    @action(detail=True, methods=['post'], permission_classes=[IsCampaignOwnerOrReadOnly])
    def add_gallery(self, request, slug=None):
        campaign = self.get_object()
        images = request.FILES.getlist('images')
        created = []
        for i, img in enumerate(images):
            obj = CampaignImage.objects.create(campaign=campaign, image=img, order=i)
            created.append(CampaignImageSerializer(obj).data)
        return Response(created, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['post'], permission_classes=[IsCampaignOwnerOrReadOnly])
    def add_update(self, request, slug=None):
        campaign = self.get_object()
        serializer = CampaignUpdateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save(campaign=campaign)
        return Response(serializer.data, status=status.HTTP_201_CREATED)


class PublicStatsView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        close_campaigns_past_grace()
        approved = filter_publicly_visible(Campaign.objects.all())
        aggregates = approved.aggregate(
            total_raised=Sum('raised_amount'),
            total_donors=Sum('donor_count'),
        )
        return Response({
            'total_campaigns': approved.count(),
            'total_raised': float(aggregates['total_raised'] or 0),
            'total_donors': aggregates['total_donors'] or 0,
            'total_cities': approved.exclude(city='').values('city').distinct().count(),
            'total_categories': Category.objects.filter(is_active=True).count(),
        })


class GlobalSearchView(generics.ListAPIView):
    serializer_class = CampaignListSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        close_campaigns_past_grace()
        q = self.request.query_params.get('q', '')
        return filter_publicly_visible(
            Campaign.objects.filter(
                Q(title__icontains=q) | Q(description__icontains=q) | Q(city__icontains=q)
            )
        ).select_related('category', 'owner')[:20]
