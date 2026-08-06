"""PDF invoice generation."""

import io
import logging
from decimal import Decimal

from django.conf import settings
from django.core.files.base import ContentFile
from django.utils import timezone
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle

logger = logging.getLogger(__name__)


def generate_invoice_pdf(payment, *, send_email: bool = True) -> 'Invoice':
    from invoices.models import Invoice

    order = payment.order
    if not order:
        raise ValueError('Payment has no associated order')

    invoice = Invoice.objects.filter(order=order).first()
    if invoice and invoice.pdf_file:
        return invoice

    invoice, created = Invoice.objects.get_or_create(
        order=order,
        defaults={
            'user': payment.user,
            'payment': payment,
            'customer_name': order.customer_name,
            'customer_email': order.customer_email,
            'customer_phone': order.customer_phone,
            'subtotal': order.subtotal,
            'tax': order.tax,
            'discount': order.discount,
            'total': order.total,
            'currency': order.currency,
            'payment_method': payment.provider,
            'transaction_id': payment.transaction_id,
            'status': Invoice.Status.ISSUED,
            'issued_at': timezone.now(),
        },
    )

    if not created:
        invoice.payment = payment
        invoice.status = Invoice.Status.PAID
        invoice.transaction_id = payment.transaction_id
        invoice.save()

    buffer = io.BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=A4, rightMargin=20 * mm, leftMargin=20 * mm)
    styles = getSampleStyleSheet()
    story = []

    story.append(Paragraph('<b>ilacaawi</b> — East Africa Crowdfunding', styles['Title']))
    story.append(Paragraph(f'Invoice {invoice.invoice_number}', styles['Heading2']))
    story.append(Spacer(1, 12))

    story.append(Paragraph(f'<b>Bill To:</b> {invoice.customer_name}', styles['Normal']))
    story.append(Paragraph(f'Email: {invoice.customer_email}', styles['Normal']))
    if invoice.customer_phone:
        story.append(Paragraph(f'Phone: {invoice.customer_phone}', styles['Normal']))
    story.append(Spacer(1, 12))

    items_data = [['Item', 'Qty', 'Price', 'Total']]
    for item in order.items.all():
        items_data.append([
            item.name,
            str(item.quantity),
            f'${item.unit_price}',
            f'${item.total}',
        ])

    table = Table(items_data, colWidths=[200, 50, 80, 80])
    table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#E53935')),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, -1), 10),
        ('BOTTOMPADDING', (0, 0), (-1, 0), 8),
        ('GRID', (0, 0), (-1, -1), 0.5, colors.grey),
    ]))
    story.append(table)
    story.append(Spacer(1, 16))

    totals = [
        ['Subtotal', f'${invoice.subtotal}'],
        ['Tax', f'${invoice.tax}'],
        ['Discount', f'-${invoice.discount}'],
        ['Total', f'${invoice.total}'],
    ]
    totals_table = Table(totals, colWidths=[300, 110], hAlign='RIGHT')
    totals_table.setStyle(TableStyle([
        ('FONTNAME', (0, -1), (-1, -1), 'Helvetica-Bold'),
        ('ALIGN', (1, 0), (-1, -1), 'RIGHT'),
    ]))
    story.append(totals_table)
    story.append(Spacer(1, 20))

    story.append(Paragraph(f'<b>Payment Method:</b> {payment.get_provider_display()}', styles['Normal']))
    story.append(Paragraph(f'<b>Transaction ID:</b> {payment.transaction_id}', styles['Normal']))
    story.append(Paragraph(f'<b>Date:</b> {invoice.issued_at.strftime("%Y-%m-%d %H:%M")}', styles['Normal']))
    story.append(Spacer(1, 12))
    story.append(Paragraph('Thank you for your generous donation!', styles['Normal']))

    doc.build(story)
    buffer.seek(0)
    invoice.pdf_file.save(f'{invoice.invoice_number}.pdf', ContentFile(buffer.read()), save=True)
    invoice.status = Invoice.Status.PAID
    invoice.save()

    if send_email:
        from payments.tasks import send_invoice_email
        send_invoice_email.delay(str(invoice.id))
    return invoice


def send_invoice_email_task(invoice_id: str):
    from invoices.models import Invoice
    from django.core.mail import EmailMessage

    try:
        invoice = Invoice.objects.get(pk=invoice_id)
    except Invoice.DoesNotExist:
        return

    email = EmailMessage(
        subject=f'Your Invoice {invoice.invoice_number} - ilacaawi',
        body='Thank you for your payment. Your invoice is attached.',
        from_email=settings.DEFAULT_FROM_EMAIL,
        to=[invoice.customer_email],
    )
    if invoice.pdf_file:
        email.attach_file(invoice.pdf_file.path)
    email.send(fail_silently=True)
