import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import {
  ShieldCheckIcon,
  ChevronLeftIcon,
  CheckCircleIcon,
  CreditCardIcon,
  DevicePhoneMobileIcon,
  BuildingLibraryIcon,
  BoltIcon,
  GlobeAltIcon,
  ArrowPathIcon,
} from '@heroicons/react/24/outline'
import { CheckCircleIcon as CheckCircleSolid } from '@heroicons/react/24/solid'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import MobileWalletModal from '@/components/donate/MobileWalletModal'
import MobileWalletCheckoutForm from '@/components/donate/MobileWalletCheckoutForm'
import StripeCheckoutForm from '@/components/donate/StripeCheckoutForm'
import { cn } from '@/lib/utils'
import type { PaymentMethod } from '@/types'
import type { WalletCheckoutData } from '@/services/paymentService'

interface PaymentMethodOption {
  id: PaymentMethod
  label: string
  description: string
  icon: typeof CreditCardIcon
  iconBg: string
  iconColor: string
  badge?: string
  features: string[]
  brand: ReactNode
}

function CardBrandBadges() {
  return (
    <div className="flex items-center gap-1.5">
      <span className="rounded-md bg-[#1A1F71] px-2 py-1 text-[10px] font-bold tracking-wide text-white shadow-sm">VISA</span>
      <span className="rounded-md bg-gradient-to-r from-[#EB001B] to-[#F79E1B] px-2 py-1 text-[10px] font-bold text-white shadow-sm">MC</span>
      <span className="hidden rounded-md bg-black px-2 py-1 text-[10px] font-semibold text-white sm:inline"> Pay</span>
    </div>
  )
}

function ZaadBadge() {
  return (
    <span className="rounded-lg bg-gradient-to-br from-green-600 to-green-700 px-3 py-1.5 text-xs font-bold tracking-wide text-white shadow-sm">
      ZAAD
    </span>
  )
}

function EdahabBadge() {
  return (
    <span className="rounded-lg bg-gradient-to-br from-orange-500 to-orange-600 px-3 py-1.5 text-xs font-bold tracking-wide text-white shadow-sm">
      eDahab
    </span>
  )
}

function BankBadge() {
  return (
    <span className="rounded-lg bg-gradient-to-br from-slate-700 to-slate-900 px-3 py-1.5 text-xs font-bold tracking-wide text-white shadow-sm">
      BANK
    </span>
  )
}

export const PAYMENT_METHODS: PaymentMethodOption[] = [
  {
    id: 'stripe',
    label: 'Card Payment',
    description: 'Visa, Mastercard, Apple Pay, Google Pay',
    icon: CreditCardIcon,
    iconBg: 'bg-indigo-100 dark:bg-indigo-900/40',
    iconColor: 'text-indigo-600 dark:text-indigo-400',
    features: ['International cards', 'Instant confirmation'],
    brand: <CardBrandBadges />,
  },
  {
    id: 'zaad',
    label: 'ZAAD',
    description: 'Telesom mobile money',
    icon: DevicePhoneMobileIcon,
    iconBg: 'bg-green-100 dark:bg-green-900/40',
    iconColor: 'text-green-600 dark:text-green-400',
    badge: 'Popular',
    features: ['Fast USSD pay', 'Local number'],
    brand: <ZaadBadge />,
  },
  {
    id: 'edahab',
    label: 'eDahab',
    description: 'Dahabshiil mobile money',
    icon: DevicePhoneMobileIcon,
    iconBg: 'bg-orange-100 dark:bg-orange-900/40',
    iconColor: 'text-orange-600 dark:text-orange-400',
    features: ['OTP verified', 'Wide coverage'],
    brand: <EdahabBadge />,
  },
  {
    id: 'bank',
    label: 'Bank Transfer',
    description: 'Direct bank payment',
    icon: BuildingLibraryIcon,
    iconBg: 'bg-slate-100 dark:bg-slate-800',
    iconColor: 'text-slate-600 dark:text-slate-400',
    features: ['Manual reference', '1–2 business days'],
    brand: <BankBadge />,
  },
]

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
  walletDisplay?: {
    amount: number
    campaignTitle: string
  } | null
}

function MethodCard({
  method,
  selected,
  onSelect,
}: {
  method: PaymentMethodOption
  selected: boolean
  onSelect: () => void
}) {
  const Icon = method.icon

  return (
    <button
      type="button"
      onClick={onSelect}
      className={cn(
        'group relative w-full rounded-2xl border-2 p-4 text-left transition-all duration-200',
        selected
          ? 'border-primary bg-primary/[0.06] shadow-md shadow-primary/10 ring-2 ring-primary/25 dark:bg-primary/10'
          : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-sm dark:border-gray-700 dark:bg-gray-900 dark:hover:border-gray-600',
      )}
    >
      {method.badge && (
        <span className="absolute -top-2.5 right-3 rounded-full bg-primary px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white shadow-sm">
          {method.badge}
        </span>
      )}

      <div className="flex items-start gap-3">
        <div className={cn('flex h-11 w-11 shrink-0 items-center justify-center rounded-xl', method.iconBg)}>
          <Icon className={cn('h-5 w-5', method.iconColor)} />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <p className="font-bold text-gray-900 dark:text-white">{method.label}</p>
            {selected ? (
              <CheckCircleSolid className="h-5 w-5 shrink-0 text-primary" />
            ) : (
              <span className="h-5 w-5 shrink-0 rounded-full border-2 border-gray-300 dark:border-gray-600" />
            )}
          </div>
          <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">{method.description}</p>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            {method.brand}
          </div>

          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {method.features.map(f => (
              <span
                key={f}
                className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-medium text-gray-600 dark:bg-gray-800 dark:text-gray-400"
              >
                {f.includes('Instant') || f.includes('Fast') ? (
                  <BoltIcon className="h-3 w-3 text-amber-500" />
                ) : f.includes('International') ? (
                  <GlobeAltIcon className="h-3 w-3 text-blue-500" />
                ) : null}
                {f}
              </span>
            ))}
          </div>
        </div>
      </div>
    </button>
  )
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
  walletDisplay,
}: PaymentMethodSelectorProps) {
  const [walletModalOpen, setWalletModalOpen] = useState(false)
  const [walletSessionId, setWalletSessionId] = useState('')
  const [walletMaskedPhone, setWalletMaskedPhone] = useState('')
  const [walletProvider, setWalletProvider] = useState<'zaad' | 'edahab'>('zaad')
  const openedSessionRef = useRef('')
  const hasAutoOpenedPinRef = useRef(false)
  const walletModalOpenRef = useRef(false)
  walletModalOpenRef.current = walletModalOpen

  const selected = PAYMENT_METHODS.find(m => m.id === value)
  const isMobileWallet = value === 'zaad' || value === 'edahab'

  const handleWalletValidated = useCallback((sessionId: string, maskedPhone: string, provider: 'zaad' | 'edahab') => {
    if (walletModalOpenRef.current) return
    setWalletSessionId(sessionId)
    setWalletMaskedPhone(maskedPhone)
    setWalletProvider(provider)
    if (!hasAutoOpenedPinRef.current && openedSessionRef.current !== sessionId) {
      hasAutoOpenedPinRef.current = true
      openedSessionRef.current = sessionId
      setWalletModalOpen(true)
    }
  }, [])

  const handleWalletModalClose = useCallback(() => {
    setWalletModalOpen(false)
    openedSessionRef.current = ''
  }, [])

  useEffect(() => {
    setWalletModalOpen(false)
    setWalletSessionId('')
    setWalletMaskedPhone('')
    openedSessionRef.current = ''
    hasAutoOpenedPinRef.current = false
  }, [value])

  useEffect(() => {
    openedSessionRef.current = ''
    setWalletModalOpen(false)
    setWalletSessionId('')
    setWalletMaskedPhone('')
    hasAutoOpenedPinRef.current = false
  }, [phone])

  if (phase === 'select') {
    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-gray-100 bg-gray-50/80 px-3.5 py-3 sm:px-4 dark:border-gray-800 dark:bg-gray-900/50">
          <p className="text-sm text-gray-600 dark:text-gray-400">Choose how you would like to pay</p>
          <span className="inline-flex shrink-0 items-center gap-1.5 text-xs font-medium text-green-700 dark:text-green-400">
            <ShieldCheckIcon className="h-4 w-4" />
            Secure checkout
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {PAYMENT_METHODS.map(method => (
            <MethodCard
              key={method.id}
              method={method}
              selected={value === method.id}
              onSelect={() => onChange(method.id)}
            />
          ))}
        </div>

        <p className="text-center text-xs text-gray-400 dark:text-gray-500">
          100% of your donation goes to the campaign · Zero platform fees
        </p>
      </div>
    )
  }

  if (!selected || !value) return null

  const SelectedIcon = selected.icon

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackToSelect}
          className="inline-flex min-h-11 items-center gap-1 rounded-lg px-2.5 py-1.5 text-sm font-medium text-gray-500 transition hover:bg-gray-100 hover:text-primary dark:hover:bg-gray-800"
        >
          <ChevronLeftIcon className="h-4 w-4" />
          Change method
        </button>
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-green-500/10 px-3 py-1 text-xs font-semibold text-green-700 dark:text-green-400">
          <ShieldCheckIcon className="h-3.5 w-3.5" />
          Encrypted
        </span>
      </div>

      {!isMobileWallet && (
        <div className="flex flex-wrap items-center gap-3 rounded-2xl border-2 border-primary/20 bg-gradient-to-r from-primary/5 to-transparent p-3.5 sm:flex-nowrap sm:gap-4 sm:p-4 dark:from-primary/10">
          <div className={cn('flex h-11 w-11 shrink-0 items-center justify-center rounded-xl sm:h-12 sm:w-12', selected.iconBg)}>
            <SelectedIcon className={cn('h-6 w-6', selected.iconColor)} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">Paying with</p>
            <p className="font-bold text-gray-900 dark:text-white">{selected.label}</p>
            <p className="text-xs text-gray-500">{selected.description}</p>
          </div>
          {selected.brand}
        </div>
      )}

      {paymentPending && (
        <div className="flex gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-900/50 dark:bg-amber-950/30">
          <ArrowPathIcon className="h-5 w-5 shrink-0 animate-spin text-amber-600" />
          <div className="text-sm text-amber-800 dark:text-amber-200">
            <p className="font-semibold">Payment in progress</p>
            <p className="mt-1 opacity-90">{pendingMessage}</p>
          </div>
        </div>
      )}

      {value === 'stripe' && stripeCheckout && (
        <div className="rounded-2xl border border-gray-200 p-4 dark:border-gray-700">
          <StripeCheckoutForm
            campaignId={stripeCheckout.campaignId}
            amount={stripeCheckout.amount}
            campaignTitle={stripeCheckout.campaignTitle}
            customerName={stripeCheckout.customerName}
            customerEmail={stripeCheckout.customerEmail}
            onSuccess={result => onStripeSuccess?.(result)}
          />
        </div>
      )}

      {value === 'bank' && (
        <div className="space-y-4">
          <div className="overflow-hidden rounded-2xl border border-gray-200 dark:border-gray-700">
            <div className="bg-slate-800 px-4 py-3 dark:bg-slate-900">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Transfer to</p>
              <p className="mt-1 font-bold text-white">E-cawi Trust Account</p>
            </div>
            <div className="space-y-2 bg-gray-50 p-4 text-sm dark:bg-gray-900/50">
              <div className="flex justify-between gap-4">
                <span className="text-gray-500">Bank</span>
                <span className="font-semibold text-gray-900 dark:text-white">Premier Bank</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-gray-500">Account</span>
                <span className="font-mono font-semibold text-gray-900 dark:text-white">1234567890</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-gray-500">Name</span>
                <span className="font-semibold text-gray-900 dark:text-white">E-cawi East Africa</span>
              </div>
            </div>
          </div>
          <Input
            label="Transfer Reference"
            placeholder="Your name or bank reference number"
            value={transferReference}
            onChange={e => onTransferReferenceChange(e.target.value)}
          />
          <p className="text-xs text-gray-500">
            After transferring, enter your reference above. We will confirm within 1–2 business days.
          </p>
        </div>
      )}

      {isMobileWallet && walletDisplay && (
        <MobileWalletCheckoutForm
          provider={value as 'zaad' | 'edahab'}
          amount={walletDisplay.amount}
          campaignTitle={walletDisplay.campaignTitle}
          phone={phone}
          onPhoneChange={onPhoneChange}
          onValidated={(sid, masked) => handleWalletValidated(sid, masked, value as 'zaad' | 'edahab')}
          pinModalOpen={walletModalOpen}
          onOpenPin={() => setWalletModalOpen(true)}
          sessionReady={!!walletSessionId}
        />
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
          onClose={handleWalletModalClose}
          onSuccess={result => {
            setWalletModalOpen(false)
            onWalletSuccess?.(result)
          }}
        />
      )}

      <div className="flex items-center justify-center gap-2 text-xs text-gray-400">
        <CheckCircleIcon className="h-4 w-4 shrink-0 text-green-500" />
        <span>
          {value === 'stripe' && 'Secured by E-cawi · PCI-compliant card processing'}
          {value === 'zaad' && 'Secured by ZAAD & E-cawi · PIN & OTP protected'}
          {value === 'edahab' && 'Secured by eDahab & E-cawi · OTP verified'}
          {value === 'bank' && 'Secured by E-cawi · Bank transfer verification'}
        </span>
      </div>
    </div>
  )
}