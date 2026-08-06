import { useEffect, type ReactNode } from 'react'
import { XMarkIcon } from '@heroicons/react/24/outline'
import { motion, AnimatePresence } from 'framer-motion'
import { cn } from '@/lib/utils'

interface ModalProps {
  isOpen: boolean
  onClose: () => void
  title?: string
  subtitle?: string
  header?: ReactNode
  children: ReactNode
  size?: 'sm' | 'md' | 'lg' | 'xl' | '2xl'
  bodyClassName?: string
  mobileFullscreen?: boolean
}

export default function Modal({
  isOpen,
  onClose,
  title,
  subtitle,
  header,
  children,
  size = 'md',
  bodyClassName,
  mobileFullscreen = false,
}: ModalProps) {
  const sizes = {
    sm: 'max-w-md',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    xl: 'max-w-3xl',
    '2xl': 'max-w-4xl',
  }

  useEffect(() => {
    if (isOpen) document.body.style.overflow = 'hidden'
    else document.body.style.overflow = ''
    return () => { document.body.style.overflow = '' }
  }, [isOpen])

  return (
    <AnimatePresence>
      {isOpen && (
        <div className={cn(
          'fixed inset-0 z-50 flex items-center justify-center',
          mobileFullscreen ? 'p-0' : 'p-4 sm:p-6',
        )}>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/60 backdrop-blur-md"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ type: 'spring', duration: 0.35, bounce: 0.15 }}
            className={cn(
              'relative flex w-full flex-col overflow-hidden bg-white shadow-2xl dark:bg-gray-950',
              mobileFullscreen
                ? 'h-full max-h-full rounded-none border-0 md:max-h-[92vh] md:rounded-2xl md:border md:border-white/20 dark:md:border-gray-700'
                : 'rounded-2xl border border-white/20 max-h-[92vh]',
              sizes[size],
            )}
          >
            {(header || title) && (
              <div className={cn(
                'shrink-0 border-b border-gray-200 bg-gradient-to-r from-primary/5 via-white to-brand-heart/5 dark:border-gray-800 dark:from-primary/10 dark:via-gray-950 dark:to-brand-heart/10',
                mobileFullscreen ? 'px-4 py-3 safe-top md:px-6 md:py-5' : 'px-6 py-5',
              )}>
                {header ?? (
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="text-xl font-bold text-gray-900 dark:text-white">{title}</h3>
                      {subtitle && (
                        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{subtitle}</p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={onClose}
                      className="rounded-xl p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-800 dark:hover:text-gray-200"
                      aria-label="Close"
                    >
                      <XMarkIcon className="h-5 w-5" />
                    </button>
                  </div>
                )}
              </div>
            )}
            <div className={cn(
              'flex-1 overflow-y-auto py-5',
              mobileFullscreen ? 'px-4 pb-[max(1rem,env(safe-area-inset-bottom))] md:px-6' : 'px-6',
              bodyClassName,
            )}>
              {children}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
