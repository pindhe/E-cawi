from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Donation
from .serializers import DonationCreateSerializer, DonationSerializer


class DonationCreateView(generics.CreateAPIView):
    serializer_class = DonationCreateSerializer
    permission_classes = [permissions.AllowAny]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        donation = serializer.save()
        data = DonationSerializer(donation).data
        payment_result = getattr(donation, '_payment_result', None)
        if payment_result:
            data['payment'] = payment_result
        return Response(data, status=status.HTTP_201_CREATED)


class DonationHistoryView(generics.ListAPIView):
    serializer_class = DonationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Donation.objects.filter(
            donor=self.request.user, status='completed'
        ).select_related('campaign', 'donor').order_by('-created_at')


class CampaignDonationsView(generics.ListAPIView):
    serializer_class = DonationSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        return Donation.objects.filter(
            campaign__slug=self.kwargs['slug'], status='completed'
        ).select_related('donor', 'campaign').order_by('-created_at')[:20]


class TopDonorsView(generics.ListAPIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request, slug):
        from django.db.models import Sum
        donors = Donation.objects.filter(
            campaign__slug=slug, status='completed', is_anonymous=False
        ).values('donor__id', 'donor__first_name', 'donor__last_name', 'donor__avatar').annotate(
            total=Sum('amount'), count=Sum('amount')
        ).order_by('-total')[:10]
        result = []
        for d in donors:
            name = f"{d['donor__first_name']} {d['donor__last_name']}".strip()
            result.append({
                'name': name or 'Donor',
                'avatar': request.build_absolute_uri(d['donor__avatar']) if d['donor__avatar'] else None,
                'total': float(d['total']),
            })
        return Response(result)


class ReceiptView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, receipt_number):
        try:
            donation = Donation.objects.select_related('campaign', 'donor').get(
                receipt_number=receipt_number
            )
            if donation.donor != request.user and request.user.role != 'admin':
                return Response({'detail': 'Not authorized.'}, status=status.HTTP_403_FORBIDDEN)
            return Response(DonationSerializer(donation).data)
        except Donation.DoesNotExist:
            return Response({'detail': 'Receipt not found.'}, status=status.HTTP_404_NOT_FOUND)
