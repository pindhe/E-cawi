import { useCallback, useEffect, useRef, useState } from 'react'
import { CheckCircleIcon, DevicePhoneMobileIcon } from '@heroicons/react/24/outline'
import Button from '@/components/ui/Button'
import { validateWalletNumber } from '@/services/paymentService'
import { cn, formatCurrency } from '@/lib/utils'

type PhoneStatus = 'idle' | 'checking' | 'valid' | 'invalid'

const WALLET_CONFIG = {
  zaad: {
    label: 'ZAAD',
    badge: 'Z',
    description: 'Telesom mobile money',
    header: 'from-green-600 to-green-700',
    accent: 'text-green-600',
    border: 'border-green-200 dark:border-green-800/50',
    bg: 'bg-green-50/80 dark:bg-green-950/20',
    ring: 'focus-within:ring-green-500/30 focus-within:border-green-500',
    btn: '!bg-green-600 hover:!bg-green-700',
    chip: 'bg-green-600',
    valid: 'text-green-600',
  },
  edahab: {
    label: 'eDahab',
    badge: 'eD',
    description: 'Dahabshiil mobile money',
    header: 'from-orange-500 to-orange-600',
    accent: 'text-orange-500',
    border: 'border-orange-200 dark:border-orange-800/50',
    bg: 'bg-orange-50/80 dark:bg-orange-950/20',
    ring: 'focus-within:ring-orange-500/30 focus-within:border-orange-500',
    btn: '!bg-orange-500 hover:!bg-orange-600',
    chip: 'bg-orange-500',
    valid: 'text-orange-600',
  },
} as const

interface MobileWalletCheckoutFormProps {
  provider: 'zaad' | 'edahab'
  amount: number
  campaignTitle: string
  phone: string
  onPhoneChange: (phone: string) => void
  onValidated: (sessionId: string, maskedPhone: string) => void
  pinModalOpen?: boolean
  onOpenPin?: () => void
  sessionReady: boolean
}

export default function MobileWalletCheckoutForm({
  provider,
  amount,
  campaignTitle,
  phone,
  onPhoneChange,
  onValidated,
  pinModalOpen = false,
  onOpenPin,
  sessionReady,
}: MobileWalletCheckoutFormProps) {
  const cfg = WALLET_CONFIG[provider]
  const [status, setStatus] = useState<PhoneStatus>('idle')
  const [message, setMessage] = useState('')
  const [maskedPhone, setMaskedPhone] = useState('')
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const lastValidatedRef = useRef('')
  const onValidatedRef = useRef(onValidated)
  onValidatedRef.current = onValidated

  const digits = phone.replace(/\D/g, '')

  const validate = useCallback(async (phoneValue: string) => {
    const clean = phoneValue.replace(/\D/g, '')
    if (clean.length < 9) {
      setStatus('idle')
      setMessage('')
      setMaskedPhone('')
      return
    }
    if (clean === lastValidatedRef.current) return

    setStatus('checking')
    setMessage('Verifying your number...')
    const result = await validateWalletNumber(provider, phoneValue)

    if (result.valid && result.session_id && result.masked_phone) {
      setStatus('valid')
      setMessage(result.message)
      setMaskedPhone(result.masked_phone)
      lastValidatedRef.current = clean
      onValidatedRef.current(result.session_id, result.masked_phone)
    } else {
      setStatus('invalid')
      setMessage(result.message)
      setMaskedPhone('')
      lastValidatedRef.current = ''
    }
  }, [provider])

  // Reset validation only when the phone number changes
  useEffect(() => {
    lastValidatedRef.current = ''
    setStatus('idle')
    setMessage('')
    setMaskedPhone('')
  }, [phone])

  // Debounced validate — skip while PIN modal is open to avoid new sessions clearing PIN
  useEffect(() => {
    if (pinModalOpen) return undefined
    if (debounceRef.current) clearTimeout(debounceRef.current)
    if (digits.length >= 9) {
      debounceRef.current = setTimeout(() => validate(phone), 600)
    }
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current) }
  }, [phone, digits.length, pinModalOpen, validate])

  return (
    <div className="mx-auto max-w-md space-y-6">
      <div className="text-center">
        <p className="text-sm text-gray-500">{campaignTitle}</p>
        <p className="mt-1 text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
          {formatCurrency(amount)}
        </p>
      </div>

      <div className={cn('overflow-hidden rounded-2xl border-2', cfg.border)}>
        <div className={cn('bg-gradient-to-r px-5 py-4 text-white', cfg.header)}>
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/20 font-black">
              {cfg.badge}
            </div>
            <div>
              <p className="font-bold">Pay with {cfg.label}</p>
              <p className="text-xs text-white/80">{cfg.description}</p>
            </div>
          </div>
        </div>

        <div className={cn('space-y-4 p-4 sm:p-5', cfg.bg)}>
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Mobile number
            </label>
            <div className={cn(
              'flex overflow-hidden rounded-xl border-2 border-gray-200 bg-white transition-all focus-within:ring-4 dark:border-gray-600 dark:bg-gray-900',
              cfg.ring,
              status === 'invalid' && 'border-red-400 ring-red-500/20',
              status === 'valid' && (provider === 'zaad' ? 'border-green-400' : 'border-orange-400'),
            )}>
              <span className={cn(
                'flex items-center px-3.5 text-sm font-bold text-white sm:px-4',
                cfg.chip,
              )}>
                63
              </span>
              <input
                type="tel"
                inputMode="numeric"
                placeholder="4567891"
                value={digits.startsWith('63') ? digits.slice(2) : digits}
                onChange={e => {
                  const part = e.target.value.replace(/\D/g, '').slice(0, 7)
                  onPhoneChange(part ? `63${part}` : '')
                }}
                className="min-h-12 min-w-0 flex-1 bg-transparent px-3.5 py-3 text-lg font-semibold tracking-wide text-gray-900 placeholder:text-gray-300 focus:outline-none sm:px-4 sm:py-3.5 dark:text-white"
                autoComplete="tel"
              />
              <div className="flex items-center pr-3.5 sm:pr-4">
                <DevicePhoneMobileIcon className="h-5 w-5 text-gray-300" />
              </div>
            </div>
            <p className="mt-2 text-xs text-gray-500">
              Enter your registered {cfg.label} number starting with 63
            </p>
            {import.meta.env.DEV && (
              <p className="mt-1.5 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:bg-amber-950/30 dark:text-amber-200">
                Demo: number <span className="font-mono font-semibold">6249555</span>
                {' · '}PIN <span className="font-mono font-semibold">0000</span>
                {' · '}code <span className="font-mono font-semibold">000000</span>
              </p>
            )}
          </div>

          {status === 'checking' && (
            <p className="flex items-center gap-2 text-sm text-gray-500">
              <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-gray-300 border-t-current" />
              {message}
            </p>
          )}

          {status === 'valid' && (
            <>
              <div className={cn(
                'flex items-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-medium',
                provider === 'zaad'
                  ? 'border-green-200 bg-green-50 text-green-700 dark:border-green-800 dark:bg-green-950/30 dark:text-green-400'
                  : 'border-orange-200 bg-orange-50 text-orange-700 dark:border-orange-800 dark:bg-orange-950/30 dark:text-orange-400',
              )}>
                <CheckCircleIcon className="h-5 w-5 shrink-0" />
                <span>{maskedPhone || message}</span>
              </div>

              {sessionReady && pinModalOpen ? (
                <p className="flex items-center justify-center gap-2 text-sm font-medium text-gray-600 dark:text-gray-300">
                  <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-gray-300 border-t-current" />
                  PIN entry open — complete payment in the popup
                </p>
              ) : sessionReady ? (
                <div className="space-y-2">
                  <Button
                    size="lg"
                    fullWidth
                    className={cfg.btn}
                    onClick={onOpenPin}
                  >
                    Enter PIN →
                  </Button>
                  <p className="text-center text-xs text-gray-500">
                    Edit your number above if needed, then continue to PIN
                  </p>
                </div>
              ) : null}
            </>
          )}

          {status === 'invalid' && (
            <p className="text-sm font-medium text-red-500">{message}</p>
          )}
        </div>
      </div>

      <p className="text-center text-xs text-gray-400">
        {status === 'valid'
          ? 'PIN verification opens automatically when your number is verified'
          : `Enter your ${cfg.label} number — PIN screen opens after verification`}
      </p>
    </div>
  )
}

export { WALLET_CONFIG }
