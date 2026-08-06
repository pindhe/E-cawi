import api from '@/lib/api'
import { formatCurrency, formatDate } from '@/lib/utils'

export interface DonationReceiptData {
  receiptNumber: string
  amount: number
  campaignTitle: string
  paymentMethod: string
  donorName: string
  donorEmail?: string
  phone?: string
  date: string
  supporterNumber?: number
}

export function buildReceiptHtml(data: DonationReceiptData): string {
  const dateStr = formatDate(data.date, 'en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })

  const rows: [string, string][] = [
    ['Date', dateStr],
    ['Donor', data.donorName],
  ]
  if (data.donorEmail) rows.push(['Email', data.donorEmail])
  if (data.phone) rows.push(['Phone', data.phone])
  rows.push(
    ['Campaign', data.campaignTitle],
    ['Payment method', data.paymentMethod],
    ['Status', 'Paid'],
  )
  if (data.supporterNumber) rows.push(['Supporter #', String(data.supporterNumber)])

  const rowsHtml = rows.map(([label, value]) => `
    <div class="row">
      <span class="label">${escapeHtml(label)}</span>
      <span class="value${label === 'Status' ? ' status' : ''}">${escapeHtml(value)}</span>
    </div>
  `).join('')

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>ilacaawi Receipt ${escapeHtml(data.receiptNumber)}</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body { height: 100%; }
    body {
      font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
      color: #0f172a;
      background: #fff;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .receipt {
      max-width: 640px;
      margin: 0 auto;
      min-height: 100%;
      display: flex;
      flex-direction: column;
    }
    .header {
      background: linear-gradient(135deg, #E53935 0%, #c62828 100%);
      color: #fff;
      padding: 32px 36px 28px;
      position: relative;
      overflow: hidden;
    }
    .header::after {
      content: '';
      position: absolute;
      top: -40px;
      right: -40px;
      width: 160px;
      height: 160px;
      border-radius: 50%;
      background: rgba(255,255,255,.08);
    }
    .header-top {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 20px;
      position: relative;
      z-index: 1;
    }
    .brand {
      font-size: 11px;
      font-weight: 700;
      letter-spacing: .14em;
      text-transform: uppercase;
      opacity: .85;
    }
    .title {
      font-size: 28px;
      font-weight: 800;
      margin-top: 6px;
      letter-spacing: -.02em;
    }
    .receipt-no {
      font-family: ui-monospace, 'Cascadia Code', monospace;
      margin-top: 10px;
      font-size: 13px;
      opacity: .9;
      letter-spacing: .04em;
    }
    .amount-box {
      flex-shrink: 0;
      text-align: right;
      background: rgba(255,255,255,.18);
      backdrop-filter: blur(8px);
      padding: 14px 18px;
      border-radius: 14px;
      border: 1px solid rgba(255,255,255,.2);
    }
    .amount-label {
      font-size: 10px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: .08em;
      opacity: .8;
    }
    .amount {
      font-size: 32px;
      font-weight: 800;
      margin-top: 2px;
      line-height: 1.1;
    }
    .body {
      flex: 1;
      padding: 28px 36px 32px;
    }
    .section-title {
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: .1em;
      color: #94a3b8;
      margin-bottom: 12px;
    }
    .details {
      border: 1px solid #f1f5f9;
      border-radius: 14px;
      overflow: hidden;
      background: #fafafa;
    }
    .row {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 16px;
      padding: 14px 18px;
      border-bottom: 1px solid #f1f5f9;
      background: #fff;
    }
    .row:last-child { border-bottom: none; }
    .label {
      font-size: 13px;
      color: #64748b;
      flex-shrink: 0;
      min-width: 120px;
    }
    .value {
      font-size: 13px;
      font-weight: 600;
      text-align: right;
      word-break: break-word;
      color: #0f172a;
    }
    .value.status {
      color: #16a34a;
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }
    .value.status::before {
      content: '✓';
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 18px;
      height: 18px;
      border-radius: 50%;
      background: #dcfce7;
      font-size: 10px;
      font-weight: 800;
    }
    .thanks {
      margin-top: 24px;
      padding: 16px 18px;
      border-radius: 12px;
      background: linear-gradient(135deg, #fef2f2, #fff7ed);
      border: 1px solid #fecaca;
      font-size: 14px;
      font-weight: 600;
      color: #E53935;
      text-align: center;
    }
    .footer {
      margin-top: 24px;
      padding-top: 20px;
      border-top: 1px dashed #e2e8f0;
      font-size: 11px;
      color: #94a3b8;
      line-height: 1.7;
      text-align: center;
    }
    .footer strong { color: #64748b; }
    @media (max-width: 640px) {
      .header {
        padding: 20px 16px 18px;
      }
      .header-top {
        flex-direction: column;
        align-items: stretch;
        gap: 14px;
      }
      .amount-box {
        text-align: left;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        padding: 12px 14px;
      }
      .amount-label { margin: 0; }
      .title { font-size: 22px; }
      .amount { font-size: 26px; }
      .body { padding: 18px 16px 22px; }
      .row {
        flex-direction: column;
        align-items: flex-start;
        gap: 4px;
        padding: 11px 14px;
      }
      .label { min-width: 0; font-size: 11px; }
      .value { text-align: left; font-size: 13px; width: 100%; }
      .thanks { margin-top: 16px; font-size: 13px; padding: 12px 14px; }
      .footer { margin-top: 16px; font-size: 10px; }
    }
    @media print {
      body { background: #fff; }
      .receipt { max-width: 100%; }
      .header { padding: 24px 28px; }
      .body { padding: 20px 28px; }
    }
  </style>
</head>
<body>
  <div class="receipt">
    <div class="header">
      <div class="header-top">
        <div>
          <div class="brand">ilacaawi East Africa</div>
          <div class="title">Donation Receipt</div>
          <div class="receipt-no">${escapeHtml(data.receiptNumber)}</div>
        </div>
        <div class="amount-box">
          <div class="amount-label">Amount paid</div>
          <div class="amount">${formatCurrency(data.amount)}</div>
        </div>
      </div>
    </div>
    <div class="body">
      <p class="section-title">Payment details</p>
      <div class="details">
        ${rowsHtml}
      </div>
      <p class="thanks">Thank you for your generous donation!</p>
      <div class="footer">
        <strong>Official receipt</strong> — This document confirms your payment on ilacaawi.<br />
        Keep it for your records. Questions? <strong>support@ilacaawi.so</strong>
      </div>
    </div>
  </div>
</body>
</html>`
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}

export async function downloadDonationReceiptPdf(data: DonationReceiptData): Promise<'pdf' | 'html'> {
  try {
    const response = await api.get(`/donations/receipt/${encodeURIComponent(data.receiptNumber)}/download/`, {
      responseType: 'blob',
    })
    const blob = new Blob([response.data], { type: 'application/pdf' })
    downloadBlob(blob, `ilacaawi-receipt-${data.receiptNumber}.pdf`)
    return 'pdf'
  } catch {
    const html = buildReceiptHtml(data)
    downloadBlob(
      new Blob([html], { type: 'text/html;charset=utf-8' }),
      `ilacaawi-receipt-${data.receiptNumber}.html`,
    )
    return 'html'
  }
}

export function printDonationReceipt(data: DonationReceiptData): void {
  const html = buildReceiptHtml(data)
  const win = window.open('', '_blank', 'width=800,height=900,scrollbars=yes')
  if (!win) return
  win.document.write(html)
  win.document.close()
  win.focus()
  setTimeout(() => win.print(), 400)
}
