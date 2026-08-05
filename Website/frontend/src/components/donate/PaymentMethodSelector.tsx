import {
  DevicePhoneMobileIcon,
  CreditCardIcon,
  WalletIcon,
  BuildingLibraryIcon,
  ShieldCheckIcon,
  CheckCircleIcon,
} from '@heroicons/react/24/outline'
import Input from '@/components/ui/Input'
import { cn } from '@/lib/utils'
import type { PaymentMethod } from '@/types'

interface PaymentMethodOption {
  id: PaymentMethod
  label: string
  provider: string
  description: string
  icon: React.ComponentType<{ className?: string }>
  accent: string
  accentBg: string
  accentRing: string
  requiresPhone: boolean
  steps: string[]
}

const PAYMENT_METHODS: PaymentMethodOption[] = [
  {
    id: 'zaad',
    label: 'ZAAD',
    provider: 'Telesom',
    description: 'Instant payment from your ZAAD mobile wallet',
    icon: DevicePhoneMobileIcon,
    accent: 'text-green-600 dark:text-green-400',
    accentBg: 'bg-green-500/10',
    accentRing: 'ring-green-500/30 border-green-500',
    requiresPhone: true,
    steps: ['Enter your ZAAD number', 'Confirm the payment on your phone', 'Receive your receipt instantly'],
  },
  {
    id: 'edahab',
    label: 'eDahab',
    provider: 'Dahabshiil',
    description: 'Pay securely using your eDahab account',
    icon: CreditCardIcon,
    accent: 'text-orange-600 dark:text-orange-400',
    accentBg: 'bg-orange-500/10',
    accentRing: 'ring-orange-500/30 border-orange-500',
    requiresPhone: true,
    steps: ['Enter your eDahab number', 'Approve the USSD or app prompt', 'Donation completes in seconds'],
  },
  {
    id: 'premier',
    label: 'Premier Wallet',
    provider: 'Premier Bank',
    description: 'Digital wallet payments via Premier Bank',
    icon: WalletIcon,
    accent: 'text-blue-600 dark:text-blue-400',
    accentBg: 'bg-blue-500/10',
    accentRing: 'ring-blue-500/30 border-blue-500',
    requiresPhone: true,
    steps: ['Enter your Premier Wallet number', 'Confirm in the Premier app', 'Get instant confirmation'],
  },
  {
    id: 'bank',
    label: 'Bank Transfer',
    provider: 'Local Banks',
    description: 'Transfer directly from your bank account',
    icon: BuildingLibraryIcon,
    accent: 'text-indigo-600 dark:text-indigo-400',
    accentBg: 'bg-indigo-500/10',
    accentRing: 'ring-indigo-500/30 border-indigo-500',
    requiresPhone: false,
    steps: ['Use campaign bank details provided', 'Include your name in the reference', 'Upload or confirm transfer to complete'],
  },
]

interface PaymentMethodSelectorProps {
  value: PaymentMethod
  onChange: (method: PaymentMethod) => void
  phone: string
  onPhoneChange: (phone: string) => void
  phoneError?: string
}

export default function PaymentMethodSelector({
  value,
  onChange,
  phone,
  onPhoneChange,
  phoneError,
}: PaymentMethodSelectorProps) {
  const selected = PAYMENT_METHODS.find(m => m.id === value)!

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h3 className="font-semibold text-gray-900 dark:text-white">Payment Method</h3>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-green-500/10 px-3 py-1 text-xs font-medium text-green-700 dark:text-green-400">
          <ShieldCheckIcon className="h-3.5 w-3.5" />
          Secure
        </span>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {PAYMENT_METHODS.map(method => {
          const active = value === method.id
          const Icon = method.icon
          return (
            <button
              key={method.id}
              type="button"
              onClick={() => onChange(method.id)}
              className={cn(
                'group relative rounded-2xl border-2 p-4 text-left transition-all duration-200',
                active
                  ? `${method.accentRing} bg-white shadow-md ring-2 dark:bg-gray-900`
                  : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-sm dark:border-gray-700 dark:bg-gray-900/50 dark:hover:border-gray-600',
              )}
            >
              {active && (
                <CheckCircleIcon className={cn('absolute right-3 top-3 h-5 w-5', method.accent)} />
              )}
              <div className="flex items-start gap-3">
                <div className={cn('flex h-11 w-11 shrink-0 items-center justify-center rounded-xl', method.accentBg)}>
                  <Icon className={cn('h-5 w-5', method.accent)} />
                </div>
                <div className="min-w-0 pr-6">
                  <p className="font-bold text-gray-900 dark:text-white">{method.label}</p>
                  <p className="text-xs font-medium text-gray-500">{method.provider}</p>
                  <p className="mt-1 text-xs leading-relaxed text-gray-500 dark:text-gray-400">
                    {method.description}
                  </p>
                </div>
              </div>
            </button>
          )
        })}
      </div>

      {selected.requiresPhone && (
        <Input
          label={`${selected.label} Number`}
          type="tel"
          placeholder="e.g. 63 456 7890"
          value={phone}
          onChange={e => onPhoneChange(e.target.value)}
          error={phoneError}
        />
      )}

      <div className={cn('rounded-xl border p-4', selected.accentBg, 'border-gray-200/80 dark:border-gray-700')}>
        <p className={cn('text-sm font-semibold', selected.accent)}>How {selected.label} works</p>
        <ol className="mt-3 space-y-2">
          {selected.steps.map((step, i) => (
            <li key={step} className="flex items-start gap-2.5 text-sm text-gray-600 dark:text-gray-400">
              <span className={cn('mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white', {
                'bg-green-500': selected.id === 'zaad',
                'bg-orange-500': selected.id === 'edahab',
                'bg-blue-500': selected.id === 'premier',
                'bg-indigo-500': selected.id === 'bank',
              })}
              >
                {i + 1}
              </span>
              {step}
            </li>
          ))}
        </ol>
      </div>
    </div>
  )
}

export { PAYMENT_METHODS }
