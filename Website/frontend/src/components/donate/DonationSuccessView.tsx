import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  CheckCircleIcon,
  ArrowDownTrayIcon,
  PrinterIcon,
  HeartIcon,
  EyeIcon,
} from '@heroicons/react/24/outline'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import FundingProgressCard from '@/components/campaigns/FundingProgressCard'
import DonationNotificationPreview from '@/components/donate/DonationNotificationPreview'
import ReceiptPreviewModal from '@/components/donate/ReceiptPreviewModal'
import {
  downloadDonationReceiptPdf,
  type DonationReceiptData,
} from '@/lib/downloadDonationReceipt'
import { formatCurrency } from '@/lib/utils'
import type { Campaign } from '@/types'
import toast from 'react-hot-toast'

interface DonationSuccessViewProps {
  receipt: string
  amount: number
  campaign?: Campaign
  campaignTitle?: string
  paymentMethodLabel?: string
  donorName: string
  donorEmail?: string
  phone?: string
  sendEmail?: boolean
  sendSms?: boolean
  isGuest?: boolean
  onBackToCampaign: () => void
  onHome: () => void
}

export default function DonationSuccessView({
  receipt,
  amount,
  campaign,
  campaignTitle,
  paymentMethodLabel,
  donorName,
  donorEmail,
  phone,
  sendEmail = true,
  sendSms = true,
  isGuest = false,
  onBackToCampaign,
  onHome,
}: DonationSuccessViewProps) {
  const [downloading, setDownloading] = useState(false)
  const [previewOpen, setPreviewOpen] = useState(false)
  const [previewPrint, setPreviewPrint] = useState(false)

  const receiptData: DonationReceiptData = {
    receiptNumber: receipt,
    amount,
    campaignTitle: campaign?.title ?? campaignTitle ?? 'Campaign',
    paymentMethod: paymentMethodLabel ?? 'Payment',
    donorName,
    donorEmail,
    phone,
    date: new Date().toISOString(),
    supporterNumber: campaign?.donor_count,
  }

  const handleDownload = async () => {
    setDownloading(true)
    try {
      const kind = await downloadDonationReceiptPdf(receiptData)
      toast.success(kind === 'pdf' ? 'PDF saved to your computer' : 'Receipt saved as HTML file')
    } finally {
      setDownloading(false)
    }
  }

  const openPreview = (autoPrint = false) => {
    setPreviewPrint(autoPrint)
    setPreviewOpen(true)
  }

  return (
    <>
      <ReceiptPreviewModal
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        data={receiptData}
        autoPrint={previewPrint}
      />
    <div className="min-h-screen bg-gradient-to-b from-primary/[0.06] via-white to-gray-50 dark:from-primary/10 dark:via-gray-950 dark:to-gray-950">
      <div className="mx-auto max-w-xl px-4 py-10 sm:py-14">
        <motion.div
          initial={{ scale: 0.92, opacity: 0, y: 16 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          transition={{ type: 'spring', damping: 22, stiffness: 280 }}
          className="text-center"
        >
          <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-green-100 shadow-inner dark:bg-green-900/30">
            <CheckCircleIcon className="h-11 w-11 text-green-600 dark:text-green-400" />
          </div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Payment successful</p>
          <h1 className="mt-2 text-3xl font-bold text-gray-900 dark:text-white sm:text-4xl">Thank You!</h1>
          <p className="mx-auto mt-3 max-w-sm text-gray-600 dark:text-gray-400">
            Your generosity makes a real difference.
            {campaign?.donor_count != null && (
              <> You are supporter <span className="font-semibold text-gray-900 dark:text-white">#{campaign.donor_count}</span>!</>
            )}
          </p>
        </motion.div>

        {campaign && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mt-8"
          >
            <FundingProgressCard campaign={campaign} />
          </motion.div>
        )}

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="mt-6"
        >
          <Card padding="none" className="overflow-hidden border-primary/15 shadow-lg shadow-primary/5">
            <div className="bg-gradient-to-r from-primary to-primary/85 px-6 py-5 text-white">
              <div className="flex items-start justify-between gap-4">
                <div className="text-left">
                  <p className="text-xs font-semibold uppercase tracking-wider text-white/80">Donation receipt</p>
                  <p className="mt-1 font-mono text-sm font-bold">{receipt}</p>
                </div>
                <div className="rounded-xl bg-white/15 px-3 py-2 text-right backdrop-blur-sm">
                  <p className="text-[10px] uppercase tracking-wide text-white/70">Amount paid</p>
                  <p className="text-xl font-bold">{formatCurrency(amount)}</p>
                </div>
              </div>
            </div>

            <div className="space-y-0 divide-y divide-gray-100 px-6 dark:divide-gray-800">
              <ReceiptRow label="Donor" value={donorName} />
              <ReceiptRow label="Campaign" value={campaign?.title ?? campaignTitle ?? '—'} />
              {paymentMethodLabel && <ReceiptRow label="Payment method" value={paymentMethodLabel} />}
              <ReceiptRow label="Status" value="Paid" highlight />
            </div>

            <div className="border-t border-gray-100 bg-gray-50/80 px-6 py-4 dark:border-gray-800 dark:bg-gray-900/40">
              <DonationNotificationPreview
                email={donorEmail}
                phone={phone}
                sendEmail={sendEmail}
                sendSms={sendSms}
                isGuest={isGuest}
                compact
              />
            </div>

            <div className="flex flex-col gap-2 border-t border-gray-100 p-4 dark:border-gray-800">
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                <Button
                  fullWidth
                  className="shadow-md shadow-primary/20"
                  onClick={handleDownload}
                  isLoading={downloading}
                >
                  <ArrowDownTrayIcon className="mr-2 h-4 w-4" />
                  Download
                </Button>
                <Button
                  fullWidth
                  variant="outline"
                  onClick={() => openPreview(false)}
                >
                  <EyeIcon className="mr-2 h-4 w-4" />
                  Preview
                </Button>
                <Button
                  fullWidth
                  variant="outline"
                  onClick={() => openPreview(true)}
                >
                  <PrinterIcon className="mr-2 h-4 w-4" />
                  Print
                </Button>
              </div>
              <p className="text-center text-[11px] text-gray-400">
                Download saves PDF to your computer · Print opens preview with print dialog
              </p>
            </div>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.25 }}
          className="mt-8 flex flex-wrap justify-center gap-3"
        >
          <Button variant="outline" onClick={onBackToCampaign}>Back to Campaign</Button>
          <Button onClick={onHome}>Home</Button>
        </motion.div>

        <p className="mt-6 flex items-center justify-center gap-1.5 text-xs text-gray-400">
          <HeartIcon className="h-3.5 w-3.5 text-primary" />
          Secured by ilacaawi
        </p>
      </div>
    </div>
    </>
  )
}

function ReceiptRow({
  label,
  value,
  highlight,
}: {
  label: string
  value: string
  highlight?: boolean
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-3.5 text-sm">
      <span className="text-gray-500">{label}</span>
      <span className={`text-right font-medium ${highlight ? 'text-green-600 dark:text-green-400' : 'text-gray-900 dark:text-white'}`}>
        {value}
      </span>
    </div>
  )
}
