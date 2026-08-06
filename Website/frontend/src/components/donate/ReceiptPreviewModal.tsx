import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  XMarkIcon,
  ArrowDownTrayIcon,
  PrinterIcon,
  DocumentTextIcon,
} from '@heroicons/react/24/outline'
import Button from '@/components/ui/Button'
import {
  buildReceiptHtml,
  downloadDonationReceiptPdf,
  type DonationReceiptData,
} from '@/lib/downloadDonationReceipt'
import toast from 'react-hot-toast'

interface ReceiptPreviewModalProps {
  open: boolean
  onClose: () => void
  data: DonationReceiptData
  autoPrint?: boolean
}

export default function ReceiptPreviewModal({
  open,
  onClose,
  data,
  autoPrint = false,
}: ReceiptPreviewModalProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null)
  const [downloading, setDownloading] = useState(false)
  const printedRef = useRef(false)

  useEffect(() => {
    if (!open) return undefined
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = prev }
  }, [open])

  useEffect(() => {
    if (!open || !autoPrint || printedRef.current) return undefined
    const t = setTimeout(() => {
      iframeRef.current?.contentWindow?.print()
      printedRef.current = true
    }, 500)
    return () => clearTimeout(t)
  }, [open, autoPrint])

  useEffect(() => {
    if (!open) printedRef.current = false
  }, [open])

  const handlePrint = () => {
    iframeRef.current?.contentWindow?.focus()
    iframeRef.current?.contentWindow?.print()
  }

  const handleDownloadPdf = async () => {
    setDownloading(true)
    try {
      const kind = await downloadDonationReceiptPdf(data)
      toast.success(kind === 'pdf' ? 'PDF saved to your computer' : 'Receipt saved as HTML file')
    } finally {
      setDownloading(false)
    }
  }

  const handleDownloadHtml = () => {
    const html = buildReceiptHtml(data)
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `ilacaawi-receipt-${data.receiptNumber}.html`
    link.click()
    URL.revokeObjectURL(url)
    toast.success('Receipt saved')
  }

  if (!open) return null

  return createPortal(
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[9999] flex flex-col bg-gray-900/70 backdrop-blur-sm"
        role="dialog"
        aria-modal="true"
        aria-labelledby="receipt-preview-title"
      >
        <div className="shrink-0 border-b border-gray-200 bg-white px-4 py-3 shadow-sm dark:border-gray-800 dark:bg-gray-900">
          <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
                <DocumentTextIcon className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p id="receipt-preview-title" className="text-sm font-bold text-gray-900 dark:text-white">
                  Donation Receipt
                </p>
                <p className="font-mono text-xs text-gray-500">{data.receiptNumber}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button size="sm" onClick={handleDownloadPdf} isLoading={downloading}>
                <ArrowDownTrayIcon className="mr-1.5 h-4 w-4" />
                Download PDF
              </Button>
              <Button size="sm" variant="outline" onClick={handleDownloadHtml}>
                <ArrowDownTrayIcon className="mr-1.5 h-4 w-4" />
                Save HTML
              </Button>
              <Button size="sm" variant="outline" onClick={handlePrint}>
                <PrinterIcon className="mr-1.5 h-4 w-4" />
                Print
              </Button>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 hover:text-gray-800 dark:hover:bg-gray-800 dark:hover:text-white"
                aria-label="Close"
              >
                <XMarkIcon className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>

        <div className="flex flex-1 items-start justify-center overflow-auto p-4 sm:p-8">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full max-w-[680px] overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-black/5"
          >
            <iframe
              ref={iframeRef}
              title={`Receipt ${data.receiptNumber}`}
              srcDoc={buildReceiptHtml(data)}
              className="block h-[min(820px,75vh)] w-full border-0 bg-white"
              sandbox="allow-same-origin allow-modals"
            />
          </motion.div>
        </div>

        <p className="shrink-0 pb-4 text-center text-xs text-white/70">
          Tip: In the print dialog, choose &ldquo;Save as PDF&rdquo; to save without downloading
        </p>
      </motion.div>
    </AnimatePresence>,
    document.body,
  )
}
