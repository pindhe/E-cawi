import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { XMarkIcon } from '@heroicons/react/24/outline'

interface ImageLightboxProps {
  open: boolean
  onClose: () => void
  src: string
  alt: string
  caption?: string
}

export default function ImageLightbox({ open, onClose, src, alt, caption }: ImageLightboxProps) {
  useEffect(() => {
    if (!open) return undefined
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)

    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
  }, [open, onClose])

  if (!open) return null

  return createPortal(
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[9998] flex flex-col bg-black/92 backdrop-blur-sm"
        role="dialog"
        aria-modal="true"
        aria-label={alt}
      >
        <div className="flex shrink-0 items-center justify-between px-4 py-3 sm:px-6">
          <div className="min-w-0 flex-1 pr-4">
            {caption && (
              <p className="truncate text-sm font-medium text-white/90">{caption}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full bg-white/10 p-2.5 text-white transition hover:bg-white/20"
            aria-label="Close"
          >
            <XMarkIcon className="h-6 w-6" />
          </button>
        </div>

        <button
          type="button"
          className="flex flex-1 items-center justify-center overflow-hidden p-4 sm:p-8"
          onClick={onClose}
          aria-label="Close image"
        >
          <motion.img
            initial={{ scale: 0.92, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.92, opacity: 0 }}
            transition={{ type: 'spring', damping: 24, stiffness: 320 }}
            src={src}
            alt={alt}
            className="max-h-[calc(100vh-5rem)] max-w-full object-contain"
            onClick={e => e.stopPropagation()}
          />
        </button>

        <p className="shrink-0 pb-4 text-center text-xs text-white/50">
          Click outside or press Esc to close
        </p>
      </motion.div>
    </AnimatePresence>,
    document.body,
  )
}
