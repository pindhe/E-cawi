from django.http import FileResponse, Http404
from rest_framework import generics, permissions
from rest_framework.views import APIView
from rest_framework.response import Response

from invoices.models import Invoice
from invoices.serializers import InvoiceSerializer


class InvoiceListView(generics.ListAPIView):
    serializer_class = InvoiceSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Invoice.objects.filter(user=self.request.user).order_by('-created_at')

    def get_serializer_context(self):
        return {'request': self.request}


class InvoiceDownloadView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, invoice_number):
        try:
            invoice = Invoice.objects.get(invoice_number=invoice_number)
        except Invoice.DoesNotExist:
            raise Http404

        if invoice.user != request.user and request.user.role != 'admin':
            return Response({'detail': 'Not authorized.'}, status=403)

        if not invoice.pdf_file:
            from invoices.services import generate_invoice_pdf
            if invoice.payment_id:
                generate_invoice_pdf(invoice.payment, send_email=False)
                invoice.refresh_from_db()

        if not invoice.pdf_file:
            return Response({'detail': 'Invoice PDF not available.'}, status=404)

        return FileResponse(invoice.pdf_file.open('rb'), as_attachment=True, filename=f'{invoice.invoice_number}.pdf')
