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
      <div className="mx-auto max-w-xl px-3 py-6 pb-8 safe-bottom md:px-4 md:py-10 md:pb-10">
        <motion.div
          initial={{ scale: 0.92, opacity: 0, y: 16 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          transition={{ type: 'spring', damping: 22, stiffness: 280 }}
          className="text-center"
        >
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100 shadow-inner md:mb-5 md:h-20 md:w-20 dark:bg-green-900/30">
            <CheckCircleIcon className="h-9 w-9 text-green-600 md:h-11 md:w-11 dark:text-green-400" />
          </div>
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-primary md:text-xs">Payment successful</p>
          <h1 className="mt-1.5 text-2xl font-bold text-gray-900 dark:text-white md:mt-2 md:text-4xl">Thank You!</h1>
          <p className="mx-auto mt-2 max-w-sm text-sm text-gray-600 dark:text-gray-400 md:mt-3">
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
            className="mt-5 md:mt-8"
          >
            <FundingProgressCard campaign={campaign} />
          </motion.div>
        )}

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="mt-4 md:mt-6"
        >
          <Card padding="none" className="overflow-hidden rounded-[18px] border-primary/15 shadow-lg shadow-primary/5">
            <div className="bg-gradient-to-r from-primary to-primary/85 px-4 py-4 text-white md:px-6 md:py-5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 text-left">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-white/80 md:text-xs">Donation receipt</p>
                  <p className="mt-0.5 truncate font-mono text-xs font-bold md:mt-1 md:text-sm">{receipt}</p>
                </div>
                <div className="shrink-0 rounded-[14px] bg-white/15 px-2.5 py-2 text-right backdrop-blur-sm md:px-3">
                  <p className="text-[9px] uppercase tracking-wide text-white/70 md:text-[10px]">Amount paid</p>
                  <p className="text-lg font-bold md:text-xl">{formatCurrency(amount)}</p>
                </div>
              </div>
            </div>

            <div className="divide-y divide-gray-100 px-4 dark:divide-gray-800 md:px-6">
              <ReceiptRow label="Donor" value={donorName} />
              <ReceiptRow label="Campaign" value={campaign?.title ?? campaignTitle ?? '—'} />
              {paymentMethodLabel && <ReceiptRow label="Payment method" value={paymentMethodLabel} />}
              <ReceiptRow label="Status" value="Paid" highlight />
            </div>

            <div className="border-t border-gray-100 bg-gray-50/80 px-4 py-3 dark:border-gray-800 dark:bg-gray-900/40 md:px-6 md:py-4">
              <DonationNotificationPreview
                email={donorEmail}
                phone={phone}
                sendEmail={sendEmail}
                sendSms={sendSms}
                isGuest={isGuest}
                compact
              />
            </div>

            <div className="flex flex-col gap-2 border-t border-gray-100 p-3 dark:border-gray-800 md:p-4">
              <Button
                fullWidth
                size="lg"
                className="min-h-12 rounded-[14px] shadow-md shadow-primary/20"
                onClick={handleDownload}
                isLoading={downloading}
              >
                <ArrowDownTrayIcon className="mr-2 h-4 w-4" />
                Download PDF
              </Button>
              <div className="grid grid-cols-2 gap-2">
                <Button
                  fullWidth
                  variant="outline"
                  size="md"
                  className="min-h-12 rounded-[14px]"
                  onClick={() => openPreview(false)}
                >
                  <EyeIcon className="mr-1.5 h-4 w-4" />
                  Preview
                </Button>
                <Button
                  fullWidth
                  variant="outline"
                  size="md"
                  className="min-h-12 rounded-[14px]"
                  onClick={() => openPreview(true)}
                >
                  <PrinterIcon className="mr-1.5 h-4 w-4" />
                  Print
                </Button>
              </div>
              <p className="text-center text-[10px] leading-snug text-gray-400 md:text-[11px]">
                Download saves PDF · Print opens full receipt preview
              </p>
            </div>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.25 }}
          className="mt-6 flex flex-col gap-2 md:mt-8 md:flex-row md:justify-center md:gap-3"
        >
          <Button variant="outline" fullWidth className="min-h-12 md:w-auto" onClick={onBackToCampaign}>Back to Campaign</Button>
          <Button fullWidth className="min-h-12 md:w-auto" onClick={onHome}>Home</Button>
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
    <div className="flex items-center justify-between gap-3 py-2.5 text-sm md:py-3.5">
      <span className="shrink-0 text-xs text-gray-500 md:text-sm">{label}</span>
      <span className={`min-w-0 truncate text-right text-xs font-medium md:text-sm ${highlight ? 'text-green-600 dark:text-green-400' : 'text-gray-900 dark:text-white'}`}>
        {value}
      </span>
    </div>
  )
}
