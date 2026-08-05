import { useCallback, useEffect, useRef, useState } from 'react'
import { ShieldCheckIcon, CheckCircleIcon } from '@heroicons/react/24/outline'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import MobileWalletModal from '@/components/donate/MobileWalletModal'
import { validateWalletNumber, type WalletCheckoutData } from '@/services/paymentService'
import { cn } from '@/lib/utils'
import type { PaymentMethod } from '@/types'

interface PaymentMethodOption {
  id: PaymentMethod
  label: string
  brand: React.ReactNode
}

const PAYMENT_METHODS: PaymentMethodOption[] = [
  {
    id: 'stripe',
    label: 'Card Payment',
    brand: (
      <span className="inline-flex items-center gap-1">
        <span className="rounded bg-[#1A1F71] px-1.5 py-0.5 text-[10px] font-bold text-white">VISA</span>
        <span className="rounded bg-[#EB001B] px-1.5 py-0.5 text-[10px] font-bold text-white">MC</span>
        <span className="rounded bg-black px-1.5 py-0.5 text-[10px] font-bold text-white">Pay</span>
      </span>
    ),
  },
  {
    id: 'zaad',
    label: 'ZAAD',
    brand: (
      <span className="inline-flex items-center rounded-md bg-green-600 px-2.5 py-1 text-xs font-bold tracking-wide text-white">
        ZAAD
      </span>
    ),
  },
  {
    id: 'edahab',
    label: 'eDahab',
    brand: (
      <span className="inline-flex items-center rounded-md bg-orange-500 px-2.5 py-1 text-xs font-bold tracking-wide text-white">
        eDahab
      </span>
    ),
  },
  {
    id: 'bank',
    label: 'Bank Transfer',
    brand: (
      <span className="inline-flex items-center gap-1">
        <span className="rounded bg-gray-800 px-1.5 py-0.5 text-[10px] font-bold text-white">BANK</span>
      </span>
    ),
  },
]

type PhoneStatus = 'idle' | 'checking' | 'valid' | 'invalid'

function MobileWalletPhoneField({
  provider,
  phone,
  onPhoneChange,
  onValidated,
}: {
  provider: 'zaad' | 'edahab'
  phone: string
  onPhoneChange: (phone: string) => void
  onValidated: (sessionId: string, maskedPhone: string) => void
}) {
  const [status, setStatus] = useState<PhoneStatus>('idle')
  const [message, setMessage] = useState('')
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const lastValidatedRef = useRef('')

  const validate = useCallback(async (phoneValue: string) => {
    const digits = phoneValue.replace(/\D/g, '')
    if (digits.length < 9) {
      setStatus('idle')
      setMessage('')
      return
    }

    if (digits === lastValidatedRef.current) return

    setStatus('checking')
    setMessage('Checking number...')

    const result = await validateWalletNumber(provider, phoneValue)

    if (result.valid && result.session_id && result.masked_phone) {
      setStatus('valid')
      setMessage(result.message)
      lastValidatedRef.current = digits
      onValidated(result.session_id, result.masked_phone)
    } else {
      setStatus('invalid')
      setMessage(result.message)
      lastValidatedRef.current = ''
    }
  }, [provider, onValidated])

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current)
    lastValidatedRef.current = ''
    setStatus('idle')
    setMessage('')

    const digits = phone.replace(/\D/g, '')
    if (digits.length >= 9) {
      debounceRef.current = setTimeout(() => validate(phone), 600)
    }

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current)
    }
  }, [phone, validate])

  const label = provider === 'zaad' ? 'ZAAD Mobile Number' : 'eDahab Number'

  return (
    <div className="space-y-2">
      <Input
        label={label}
        type="tel"
        placeholder="e.g. 634567891"
        value={phone}
        onChange={e => onPhoneChange(e.target.value)}
        error={status === 'invalid' ? message : undefined}
      />
      {status === 'checking' && (
        <p className="flex items-center gap-1.5 text-sm text-gray-500">
          <span className="inline-block h-3 w-3 animate-spin rounded-full border-2 border-gray-300 border-t-primary" />
          {message}
        </p>
      )}
      {status === 'valid' && (
        <p className="flex items-center gap-1.5 text-sm font-medium text-green-600">
          <CheckCircleIcon className="h-4 w-4" />
          {message}
        </p>
      )}
    </div>
  )
}

interface PaymentMethodSelectorProps {
  value: PaymentMethod
  onChange: (method: PaymentMethod) => void
  phone: string
  onPhoneChange: (phone: string) => void
  transferReference: string
  onTransferReferenceChange: (value: string) => void
  phoneError?: string
  onContinue: () => void
  continueLabel?: string
  isLoading?: boolean
  disabled?: boolean
  paymentPending?: boolean
  pendingMessage?: string
  walletCheckout?: WalletCheckoutData | null
  onWalletSuccess?: (result: { reference?: string; donation_id?: string; receipt_number?: string }) => void
}

function PaymentFields({
  method,
  phone,
  onPhoneChange,
  transferReference,
  onTransferReferenceChange,
  onWalletValidated,
}: {
  method: PaymentMethod
  phone: string
  onPhoneChange: (phone: string) => void
  transferReference: string
  onTransferReferenceChange: (value: string) => void
  onWalletValidated: (sessionId: string, maskedPhone: string, provider: 'zaad' | 'edahab') => void
}) {
  if (method === 'stripe') {
    return (
      <p className="text-sm text-gray-600 dark:text-gray-400">
        Pay securely with Visa, Mastercard, Apple Pay, or Google Pay via Stripe.
      </p>
    )
  }

  if (method === 'bank') {
    return (
      <div className="space-y-3">
        <div className="rounded-lg bg-gray-50 p-3 text-sm dark:bg-gray-800/80">
          <p className="font-medium text-gray-900 dark:text-white">Caawi Trust Account</p>
          <p className="mt-1 text-gray-600 dark:text-gray-400">Premier Bank · Account 1234567890</p>
          <p className="text-gray-600 dark:text-gray-400">Include campaign name in transfer reference</p>
        </div>
        <Input
          label="Transfer Reference"
          placeholder="Your name or reference number"
          value={transferReference}
          onChange={e => onTransferReferenceChange(e.target.value)}
        />
      </div>
    )
  }

  return (
    <MobileWalletPhoneField
      provider={method as 'zaad' | 'edahab'}
      phone={phone}
      onPhoneChange={onPhoneChange}
      onValidated={(sessionId, masked) => onWalletValidated(sessionId, masked, method as 'zaad' | 'edahab')}
    />
  )
}

export default function PaymentMethodSelector({
  value,
  onChange,
  phone,
  onPhoneChange,
  transferReference,
  onTransferReferenceChange,
  onContinue,
  continueLabel = 'Pay Now',
  isLoading = false,
  disabled = false,
  paymentPending = false,
  pendingMessage,
  walletCheckout,
  onWalletSuccess,
}: PaymentMethodSelectorProps) {
  const [walletModalOpen, setWalletModalOpen] = useState(false)
  const [walletSessionId, setWalletSessionId] = useState('')
  const [walletMaskedPhone, setWalletMaskedPhone] = useState('')
  const [walletProvider, setWalletProvider] = useState<'zaad' | 'edahab'>('zaad')
  const openedSessionRef = useRef('')

  const isMobileWallet = value === 'zaad' || value === 'edahab'

  const handleWalletValidated = useCallback((sessionId: string, maskedPhone: string, provider: 'zaad' | 'edahab') => {
    setWalletSessionId(sessionId)
    setWalletMaskedPhone(maskedPhone)
    setWalletProvider(provider)
    if (openedSessionRef.current !== sessionId) {
      openedSessionRef.current = sessionId
      setWalletModalOpen(true)
    }
  }, [])

  const handleWalletSuccess = (result: { reference?: string; donation_id?: string; receipt_number?: string }) => {
    setWalletModalOpen(false)
    onWalletSuccess?.(result)
  }

  useEffect(() => {
    setWalletModalOpen(false)
    setWalletSessionId('')
    openedSessionRef.current = ''
  }, [value])

  useEffect(() => {
    openedSessionRef.current = ''
  }, [phone])

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h3 className="font-semibold text-gray-900 dark:text-white">Payment Method</h3>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-green-500/10 px-3 py-1 text-xs font-medium text-green-700 dark:text-green-400">
          <ShieldCheckIcon className="h-3.5 w-3.5" />
          Secure
        </span>
      </div>

      {paymentPending && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800 dark:border-amber-800 dark:bg-amber-900/20 dark:text-amber-200">
          <p className="font-medium">Payment in progress</p>
          <p className="mt-1">{pendingMessage || 'Waiting for payment confirmation...'}</p>
        </div>
      )}

      <div className="space-y-3">
        {PAYMENT_METHODS.map(method => {
          const active = value === method.id

          return (
            <div
              key={method.id}
              className={cn(
                'overflow-hidden rounded-xl border-2 bg-white transition-all duration-200 dark:bg-gray-900',
                active ? 'border-primary shadow-sm' : 'border-gray-200 dark:border-gray-700',
              )}
            >
              <button
                type="button"
                onClick={() => onChange(method.id)}
                className="flex w-full items-center justify-between gap-4 px-4 py-4 text-left"
                disabled={paymentPending}
              >
                <span className="font-semibold text-gray-900 dark:text-white">{method.label}</span>
                {method.brand}
              </button>

              {active && (
                <div className="space-y-4 border-t border-gray-100 px-4 pb-4 pt-4 dark:border-gray-800">
                  <PaymentFields
                    method={method.id}
                    phone={phone}
                    onPhoneChange={onPhoneChange}
                    transferReference={transferReference}
                    onTransferReferenceChange={onTransferReferenceChange}
                    onWalletValidated={handleWalletValidated}
                  />

                  {isMobileWallet ? (
                    <div className="rounded-xl bg-gray-50 p-3 text-center dark:bg-gray-800/50">
                      <p className="text-xs text-gray-500">
                        Enter your {value === 'zaad' ? 'ZAAD' : 'eDahab'} number above
                      </p>
                      <p className="mt-0.5 text-xs font-medium text-gray-700 dark:text-gray-300">
                        PIN verification opens automatically when verified
                      </p>
                      {walletSessionId && !walletModalOpen && (
                        <button
                          type="button"
                          onClick={() => setWalletModalOpen(true)}
                          className="mt-2 text-xs font-semibold text-primary hover:underline"
                        >
                          Continue to PIN →
                        </button>
                      )}
                    </div>
                  ) : (
                    <Button
                      size="lg"
                      fullWidth
                      variant="secondary"
                      className="!bg-secondary hover:!bg-secondary-dark"
                      onClick={onContinue}
                      isLoading={isLoading || paymentPending}
                      disabled={disabled || paymentPending}
                    >
                      {continueLabel}
                    </Button>
                  )}
                </div>
              )}
            </div>
          )
        })}
      </div>

      {walletCheckout && walletSessionId && (
        <MobileWalletModal
          open={walletModalOpen}
          provider={walletProvider}
          sessionId={walletSessionId}
          maskedPhone={walletMaskedPhone}
          checkoutData={walletCheckout}
          onClose={() => setWalletModalOpen(false)}
          onSuccess={handleWalletSuccess}
        />
      )}
    </div>
  )
}

export { PAYMENT_METHODS }
