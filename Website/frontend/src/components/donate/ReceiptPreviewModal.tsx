import { useCallback, useEffect, useRef, useState } from 'react'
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
import { cn } from '@/lib/utils'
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
  const [iframeHeight, setIframeHeight] = useState(520)
  const printedRef = useRef(false)

  const resizeIframe = useCallback(() => {
    const iframe = iframeRef.current
    const doc = iframe?.contentDocument
    if (!doc?.body) return
    const height = Math.max(doc.body.scrollHeight, doc.documentElement.scrollHeight, 420)
    setIframeHeight(height)
  }, [])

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
    }, 600)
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
        className="fixed inset-0 z-[9999] flex flex-col bg-gray-950/80 backdrop-blur-md"
        role="dialog"
        aria-modal="true"
        aria-labelledby="receipt-preview-title"
      >
        {/* Header */}
        <div className="shrink-0 border-b border-gray-200/80 bg-white px-3 py-2.5 safe-top dark:border-gray-800 dark:bg-gray-900 md:px-4 md:py-3">
          <div className="mx-auto flex max-w-3xl items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[12px] bg-primary/10">
              <DocumentTextIcon className="h-5 w-5 text-primary" />
            </div>
            <div className="min-w-0 flex-1">
              <p id="receipt-preview-title" className="truncate text-sm font-bold text-gray-900 dark:text-white">
                Donation Receipt
              </p>
              <p className="truncate font-mono text-[11px] text-gray-500">{data.receiptNumber}</p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-[12px] text-gray-500 transition hover:bg-gray-100 hover:text-gray-800 dark:hover:bg-gray-800 dark:hover:text-white"
              aria-label="Close"
            >
              <XMarkIcon className="h-5 w-5" />
            </button>
          </div>

          {/* Desktop inline actions */}
          <div className="mx-auto mt-2.5 hidden max-w-3xl flex-wrap gap-2 md:flex">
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
          </div>
        </div>

        {/* Receipt preview */}
        <div className="flex flex-1 justify-center overflow-y-auto overscroll-contain px-3 py-3 md:px-6 md:py-5">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full max-w-[640px] overflow-hidden rounded-[18px] bg-white shadow-2xl ring-1 ring-black/5"
          >
            <iframe
              ref={iframeRef}
              title={`Receipt ${data.receiptNumber}`}
              srcDoc={buildReceiptHtml(data)}
              onLoad={resizeIframe}
              className="block w-full border-0 bg-white"
              style={{ height: iframeHeight }}
              sandbox="allow-same-origin allow-modals"
            />
          </motion.div>
        </div>

        {/* Mobile sticky actions */}
        <div className="shrink-0 border-t border-gray-200/80 bg-white px-3 py-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] dark:border-gray-800 dark:bg-gray-900 md:hidden">
          <div className="mx-auto flex max-w-3xl flex-col gap-2">
            <Button
              fullWidth
              size="lg"
              className="min-h-12 rounded-[14px]"
              onClick={handleDownloadPdf}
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
                onClick={handleDownloadHtml}
              >
                Save HTML
              </Button>
              <Button
                fullWidth
                variant="outline"
                size="md"
                className="min-h-12 rounded-[14px]"
                onClick={handlePrint}
              >
                <PrinterIcon className="mr-1.5 h-4 w-4" />
                Print
              </Button>
            </div>
            <p className="text-center text-[10px] leading-snug text-gray-400">
              Tip: In print dialog, choose &ldquo;Save as PDF&rdquo;
            </p>
          </div>
        </div>

        <p className={cn(
          'shrink-0 pb-3 text-center text-[11px] text-white/60',
          'hidden md:block',
        )}>
          Tip: In the print dialog, choose &ldquo;Save as PDF&rdquo; to save without downloading
        </p>
      </motion.div>
    </AnimatePresence>,
    document.body,
  )
}
