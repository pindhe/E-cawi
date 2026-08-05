import { useCallback, useEffect, useRef, useState } from 'react'
import { ShieldCheckIcon, CheckCircleIcon, ChevronLeftIcon } from '@heroicons/react/24/outline'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import MobileWalletModal from '@/components/donate/MobileWalletModal'
import StripeCheckoutForm from '@/components/donate/StripeCheckoutForm'
import { validateWalletNumber, type WalletCheckoutData } from '@/services/paymentService'
import { cn } from '@/lib/utils'
import type { PaymentMethod } from '@/types'

interface PaymentMethodOption {
  id: PaymentMethod
  label: string
  description: string
  brand: React.ReactNode
}

export const PAYMENT_METHODS: PaymentMethodOption[] = [
  {
    id: 'stripe',
    label: 'Card Payment',
    description: 'Visa, Mastercard, Apple Pay, Google Pay',
    brand: (
      <span className="inline-flex items-center gap-1">
        <span className="rounded bg-[#1A1F71] px-1.5 py-0.5 text-[10px] font-bold text-white">VISA</span>
        <span className="rounded bg-[#EB001B] px-1.5 py-0.5 text-[10px] font-bold text-white">MC</span>
      </span>
    ),
  },
  {
    id: 'zaad',
    label: 'ZAAD',
    description: 'Telesom mobile money',
    brand: (
      <span className="rounded-md bg-green-600 px-2.5 py-1 text-xs font-bold text-white">ZAAD</span>
    ),
  },
  {
    id: 'edahab',
    label: 'eDahab',
    description: 'Dahabshiil mobile money',
    brand: (
      <span className="rounded-md bg-orange-500 px-2.5 py-1 text-xs font-bold text-white">eDahab</span>
    ),
  },
  {
    id: 'bank',
    label: 'Bank Transfer',
    description: 'Direct bank payment',
    brand: (
      <span className="rounded bg-gray-800 px-2 py-0.5 text-[10px] font-bold text-white">BANK</span>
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
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current) }
  }, [phone, validate])

  return (
    <div className="space-y-2">
      <Input
        label={provider === 'zaad' ? 'ZAAD Mobile Number' : 'eDahab Number'}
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
  phase: 'select' | 'form'
  value: PaymentMethod | null
  onChange: (method: PaymentMethod) => void
  onBackToSelect?: () => void
  phone: string
  onPhoneChange: (phone: string) => void
  transferReference: string
  onTransferReferenceChange: (value: string) => void
  onContinue: () => void
  continueLabel?: string
  isLoading?: boolean
  disabled?: boolean
  paymentPending?: boolean
  pendingMessage?: string
  walletCheckout?: WalletCheckoutData | null
  onWalletSuccess?: (result: { reference?: string; donation_id?: string; receipt_number?: string }) => void
  stripeCheckout?: {
    campaignId: number
    amount: number
    campaignTitle: string
    customerName: string
    customerEmail: string
  } | null
  onStripeSuccess?: (result: { reference?: string; donation_id?: string; receipt_number?: string }) => void
}

export default function PaymentMethodSelector({
  phase,
  value,
  onChange,
  onBackToSelect,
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
  stripeCheckout,
  onStripeSuccess,
}: PaymentMethodSelectorProps) {
  const [walletModalOpen, setWalletModalOpen] = useState(false)
  const [walletSessionId, setWalletSessionId] = useState('')
  const [walletMaskedPhone, setWalletMaskedPhone] = useState('')
  const [walletProvider, setWalletProvider] = useState<'zaad' | 'edahab'>('zaad')
  const openedSessionRef = useRef('')

  const selected = PAYMENT_METHODS.find(m => m.id === value)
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

  useEffect(() => {
    setWalletModalOpen(false)
    setWalletSessionId('')
    openedSessionRef.current = ''
  }, [value])

  useEffect(() => {
    openedSessionRef.current = ''
  }, [phone])

  if (phase === 'select') {
    return (
      <div className="space-y-4">
        <p className="text-sm text-gray-500">Choose how you would like to pay</p>
        <div className="grid gap-3 sm:grid-cols-2">
          {PAYMENT_METHODS.map(method => (
            <button
              key={method.id}
              type="button"
              onClick={() => onChange(method.id)}
              className={cn(
                'rounded-2xl border-2 p-4 text-left transition-all hover:shadow-md',
                value === method.id
                  ? 'border-primary bg-primary/5 shadow-sm ring-2 ring-primary/20'
                  : 'border-gray-200 bg-white hover:border-gray-300 dark:border-gray-700 dark:bg-gray-900',
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-bold text-gray-900 dark:text-white">{method.label}</p>
                  <p className="mt-0.5 text-xs text-gray-500">{method.description}</p>
                </div>
                {method.brand}
              </div>
            </button>
          ))}
        </div>
      </div>
    )
  }

  if (!selected || !value) return null

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackToSelect}
          className="inline-flex items-center gap-1 text-sm font-medium text-gray-500 hover:text-primary"
        >
          <ChevronLeftIcon className="h-4 w-4" />
          Change method
        </button>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-green-500/10 px-3 py-1 text-xs font-medium text-green-700">
          <ShieldCheckIcon className="h-3.5 w-3.5" />
          Secure
        </span>
      </div>

      <div className="flex items-center justify-between rounded-xl border-2 border-primary/30 bg-primary/5 px-4 py-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-primary">Selected</p>
          <p className="font-bold text-gray-900 dark:text-white">{selected.label}</p>
        </div>
        {selected.brand}
      </div>

      {paymentPending && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          <p className="font-medium">Payment in progress</p>
          <p className="mt-1">{pendingMessage}</p>
        </div>
      )}

      {value === 'stripe' && stripeCheckout && (
        <StripeCheckoutForm
          campaignId={stripeCheckout.campaignId}
          amount={stripeCheckout.amount}
          campaignTitle={stripeCheckout.campaignTitle}
          customerName={stripeCheckout.customerName}
          customerEmail={stripeCheckout.customerEmail}
          onSuccess={result => onStripeSuccess?.(result)}
        />
      )}

      {value === 'bank' && (
        <div className="space-y-3">
          <div className="rounded-xl bg-gray-50 p-4 text-sm dark:bg-gray-800/80">
            <p className="font-medium">Caawi Trust Account</p>
            <p className="mt-1 text-gray-500">Premier Bank · Account 1234567890</p>
          </div>
          <Input
            label="Transfer Reference"
            placeholder="Your name or reference number"
            value={transferReference}
            onChange={e => onTransferReferenceChange(e.target.value)}
          />
        </div>
      )}

      {isMobileWallet && (
        <div className="space-y-3">
          <MobileWalletPhoneField
            provider={value as 'zaad' | 'edahab'}
            phone={phone}
            onPhoneChange={onPhoneChange}
            onValidated={(sid, masked) => handleWalletValidated(sid, masked, value as 'zaad' | 'edahab')}
          />
          <p className="text-center text-xs text-gray-500">
            Enter your number — PIN verification opens automatically when verified
          </p>
          {walletSessionId && !walletModalOpen && (
            <button
              type="button"
              onClick={() => setWalletModalOpen(true)}
              className="w-full text-center text-sm font-semibold text-primary hover:underline"
            >
              Continue to PIN →
            </button>
          )}
        </div>
      )}

      {!isMobileWallet && value !== 'stripe' && (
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

      {walletCheckout && walletSessionId && (
        <MobileWalletModal
          open={walletModalOpen}
          provider={walletProvider}
          sessionId={walletSessionId}
          maskedPhone={walletMaskedPhone}
          checkoutData={walletCheckout}
          onClose={() => setWalletModalOpen(false)}
          onSuccess={result => {
            setWalletModalOpen(false)
            onWalletSuccess?.(result)
          }}
        />
      )}
    </div>
  )
}
