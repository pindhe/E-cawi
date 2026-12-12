import { EnvelopeIcon, DevicePhoneMobileIcon, BellAlertIcon } from '@heroicons/react/24/outline'
import { cn } from '@/lib/utils'

interface DonationNotificationPreviewProps {
  email?: string
  phone?: string
  sendEmail?: boolean
  sendSms?: boolean
  isGuest?: boolean
  className?: string
  compact?: boolean
}

export default function DonationNotificationPreview({
  email,
  phone,
  sendEmail = true,
  sendSms = true,
  isGuest = false,
  className,
  compact = false,
}: DonationNotificationPreviewProps) {
  const hasEmail = sendEmail && !!email?.trim() && email !== 'guest@e-cawi.so' && email !== 'guest@caawi.so'
  const phoneDigits = phone?.replace(/\D/g, '') ?? ''
  const hasSms = sendSms && phoneDigits.length >= 7

  if (!hasEmail && !hasSms) {
    if (compact || isGuest) return null
    return (
      <div className={cn(
        'rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200',
        className,
      )}>
        <p className="font-medium">Add your email or phone to receive payment confirmation.</p>
      </div>
    )
  }

  return (
    <div className={cn(
      'rounded-xl border border-primary/20 bg-primary/[0.04] px-4 py-3 dark:bg-primary/5',
      className,
    )}>
      <div className="flex items-start gap-2.5">
        <BellAlertIcon className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-gray-900 dark:text-white">
            {compact ? 'Confirmations sent automatically' : 'After payment, we automatically send'}
          </p>
          {isGuest && !compact && (
            <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
              Guest donations always include available confirmations below.
            </p>
          )}
          <div className="mt-2.5 flex flex-wrap gap-2">
            {hasEmail && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-medium text-gray-700 shadow-sm dark:bg-gray-900 dark:text-gray-200">
                <EnvelopeIcon className="h-3.5 w-3.5 text-primary" />
                Email · {email}
              </span>
            )}
            {hasSms && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-medium text-gray-700 shadow-sm dark:bg-gray-900 dark:text-gray-200">
                <DevicePhoneMobileIcon className="h-3.5 w-3.5 text-primary" />
                SMS · {formatPhoneDisplay(phoneDigits)}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function formatPhoneDisplay(digits: string) {
  if (digits.startsWith('63') && digits.length >= 9) {
    return `63 **** ${digits.slice(-3)}`
  }
  if (digits.length >= 4) {
    return `**** ${digits.slice(-4)}`
  }
  return digits
}

export { formatPhoneDisplay }
