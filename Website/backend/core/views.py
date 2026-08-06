from django.db.models import Count, Sum, Q
from django.contrib.auth import get_user_model
from django.http import HttpResponse
from django.utils import timezone
from datetime import timedelta
from rest_framework import generics, permissions, status
from rest_framework.pagination import PageNumberPagination
from rest_framework.response import Response
from rest_framework.views import APIView
from openpyxl import Workbook
from reportlab.lib import colors
from reportlab.lib.pagesizes import letter
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph
from reportlab.lib.styles import getSampleStyleSheet
import io

from campaigns.models import Campaign, CampaignReport
from donations.models import Donation
from core.permissions import IsAdmin
from accounts.serializers import UserSerializer

User = get_user_model()


class AdminDashboardView(APIView):
    permission_classes = [IsAdmin]

    def get(self, request):
        from payments.models import Payment, Refund
        from orders.models import Order
        from payments.serializers import PaymentSerializer
        from orders.serializers import OrderSerializer

        now = timezone.now()
        today_start = now.replace(hour=0, minute=0, second=0, microsecond=0)
        month_start = now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)
        year_start = now.replace(month=1, day=1, hour=0, minute=0, second=0, microsecond=0)

        paid_payments = Payment.objects.filter(status='paid')
        stats = {
            'total_users': User.objects.count(),
            'verified_users': User.objects.filter(is_verified=True).count(),
            'total_campaigns': Campaign.objects.count(),
            'pending_campaigns': Campaign.objects.filter(status='pending').count(),
            'approved_campaigns': Campaign.objects.filter(status='approved').count(),
            'rejected_campaigns': Campaign.objects.filter(status='rejected').count(),
            'total_donations': Donation.objects.filter(status='completed').count(),
            'total_raised': float(Donation.objects.filter(status='completed').aggregate(
                total=Sum('amount'))['total'] or 0),
            'total_reports': CampaignReport.objects.filter(is_resolved=False).count(),
            'today_revenue': float(paid_payments.filter(paid_at__gte=today_start).aggregate(
                t=Sum('amount'))['t'] or 0),
            'monthly_revenue': float(paid_payments.filter(paid_at__gte=month_start).aggregate(
                t=Sum('amount'))['t'] or 0),
            'yearly_revenue': float(paid_payments.filter(paid_at__gte=year_start).aggregate(
                t=Sum('amount'))['t'] or 0),
            'pending_payments': Payment.objects.filter(status__in=['pending', 'processing']).count(),
            'completed_payments': paid_payments.count(),
            'total_refunds': Refund.objects.filter(status='completed').count(),
            'total_orders': Order.objects.count(),
        }
        stats['payment_methods'] = list(
            paid_payments.values('provider').annotate(
                total=Sum('amount'), count=Count('id'),
            ).order_by('-total')
        )
        recent_campaigns = Campaign.objects.select_related('owner', 'category').order_by('-created_at')[:10]
        from campaigns.serializers import CampaignListSerializer
        stats['recent_campaigns'] = CampaignListSerializer(
            recent_campaigns, many=True, context={'request': request}
        ).data
        stats['recent_payments'] = PaymentSerializer(
            Payment.objects.order_by('-created_at')[:10], many=True,
        ).data
        stats['recent_orders'] = OrderSerializer(
            Order.objects.prefetch_related('items').order_by('-created_at')[:10],
            many=True,
        ).data
        monthly = Donation.objects.filter(status='completed').extra(
            select={'month': "strftime('%%Y-%%m', created_at)"}
        ).values('month').annotate(total=Sum('amount'), count=Count('id')).order_by('month')[:12]
        stats['monthly_donations'] = list(monthly)
        stats['monthly_sales'] = list(
            paid_payments.extra(
                select={'month': "strftime('%%Y-%%m', paid_at)"}
            ).values('month').annotate(total=Sum('amount'), count=Count('id')).order_by('month')[:12]
        )
        return Response(stats)


class AdminUserListView(generics.ListAPIView):
    permission_classes = [IsAdmin]
    serializer_class = UserSerializer
    queryset = User.objects.all()
    search_fields = ['email', 'first_name', 'last_name', 'phone']
    filterset_fields = ['role', 'status', 'is_verified']


class AdminUserActionView(APIView):
    permission_classes = [IsAdmin]

    def post(self, request, pk):
        try:
            user = User.objects.get(pk=pk)
        except User.DoesNotExist:
            return Response({'detail': 'User not found.'}, status=status.HTTP_404_NOT_FOUND)
        action = request.data.get('action')
        if action == 'suspend':
            user.status = User.Status.SUSPENDED
        elif action == 'ban':
            user.status = User.Status.BANNED
        elif action == 'activate':
            user.status = User.Status.ACTIVE
        elif action == 'verify':
            user.is_verified = True
        else:
            return Response({'detail': 'Invalid action.'}, status=status.HTTP_400_BAD_REQUEST)
        user.save()
        return Response(UserSerializer(user).data)


class AdminCampaignPagination(PageNumberPagination):
    page_size = 100
    page_size_query_param = 'page_size'
    max_page_size = 500


class AdminCampaignListView(generics.ListAPIView):
    permission_classes = [IsAdmin]
    from campaigns.serializers import CampaignListSerializer
    serializer_class = CampaignListSerializer
    queryset = Campaign.objects.select_related('owner', 'category').order_by('-created_at')
    pagination_class = AdminCampaignPagination
    filterset_fields = ['status', 'is_verified', 'is_emergency', 'category']
    search_fields = ['title', 'owner__email']


class ExportExcelView(APIView):
    permission_classes = [IsAdmin]

    def get(self, request):
        wb = Workbook()
        ws = wb.active
        ws.title = 'Donations'
        ws.append(['Receipt', 'Campaign', 'Amount', 'Method', 'Donor', 'Date'])
        for d in Donation.objects.filter(status='completed').select_related('campaign', 'donor')[:1000]:
            ws.append([
                d.receipt_number, d.campaign.title, float(d.amount),
                d.payment_method, d.donor_display_name, d.created_at.strftime('%Y-%m-%d')
            ])
        output = io.BytesIO()
        wb.save(output)
        output.seek(0)
        response = HttpResponse(
            output.read(),
            content_type='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        )
        response['Content-Disposition'] = 'attachment; filename=ilacaawi_donations.xlsx'
        return response


class ExportPDFView(APIView):
    permission_classes = [IsAdmin]

    def get(self, request):
        buffer = io.BytesIO()
        doc = SimpleDocTemplate(buffer, pagesize=letter)
        styles = getSampleStyleSheet()
        elements = [Paragraph('ilacaawi Donations Report', styles['Title'])]
        data = [['Receipt', 'Campaign', 'Amount', 'Date']]
        for d in Donation.objects.filter(status='completed').select_related('campaign')[:100]:
            data.append([
                d.receipt_number, d.campaign.title[:30],
                f'${float(d.amount):,.2f}', d.created_at.strftime('%Y-%m-%d')
            ])
        table = Table(data)
        table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#16A34A')),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
            ('GRID', (0, 0), (-1, -1), 0.5, colors.grey),
        ]))
        elements.append(table)
        doc.build(elements)
        buffer.seek(0)
        response = HttpResponse(buffer.read(), content_type='application/pdf')
        response['Content-Disposition'] = 'attachment; filename=ilacaawi_report.pdf'
        return response
