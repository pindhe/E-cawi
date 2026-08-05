import { useEffect, useMemo, useRef, useState } from 'react'
import { loadStripe, type Stripe } from '@stripe/stripe-js'
import {
  Elements,
  PaymentElement,
  useElements,
  useStripe,
} from '@stripe/react-stripe-js'
import { CreditCardIcon } from '@heroicons/react/24/outline'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'
import { createPayment, getStripePublishableKey, verifyPayment } from '@/services/paymentService'
import { formatCurrency } from '@/lib/utils'

interface StripeCheckoutFormProps {
  campaignId: number
  amount: number
  campaignTitle: string
  customerName: string
  customerEmail: string
  onSuccess: (result: { receipt_number?: string; reference?: string; donation_id?: string }) => void
}

interface StripeFormInnerProps {
  amount: number
  campaignTitle: string
  customerName: string
  customerEmail: string
  paymentReference: string
  donationId?: string
  onSuccess: StripeCheckoutFormProps['onSuccess']
}

const COUNTRIES = [
  { code: 'SO', name: 'Somalia' },
  { code: 'ET', name: 'Ethiopia' },
  { code: 'KE', name: 'Kenya' },
  { code: 'DJ', name: 'Djibouti' },
  { code: 'US', name: 'United States' },
  { code: 'GB', name: 'United Kingdom' },
]

function StripePaymentFields({
  amount,
  campaignTitle,
  customerName,
  customerEmail: initialEmail,
  paymentReference,
  donationId,
  onSuccess,
}: StripeFormInnerProps) {
  const stripe = useStripe()
  const elements = useElements()
  const [email, setEmail] = useState(initialEmail)
  const [cardholderName, setCardholderName] = useState(customerName)
  const [country, setCountry] = useState('SO')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!stripe || !elements) return

    if (!email.trim()) {
      setError('Email is required')
      return
    }
    if (!cardholderName.trim()) {
      setError('Cardholder name is required')
      return
    }

    setSubmitting(true)
    setError(null)

    const { error: confirmError, paymentIntent } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        receipt_email: email,
        payment_method_data: {
          billing_details: {
            name: cardholderName,
            email,
            address: { country },
          },
        },
      },
      redirect: 'if_required',
    })

    if (confirmError) {
      setError(confirmError.message ?? 'Payment failed')
      setSubmitting(false)
      return
    }

    if (paymentIntent?.status === 'succeeded') {
      try {
        const result = await verifyPayment({ reference: paymentReference })
        if (result.status === 'paid' || result.verified) {
          onSuccess({
            reference: paymentReference,
            donation_id: donationId,
            receipt_number: donationId,
          })
          return
        }
      } catch {
        // verify may lag; still treat intent success as paid
      }
      onSuccess({ reference: paymentReference, donation_id: donationId, receipt_number: donationId })
      return
    }

    setSubmitting(false)
    setError('Payment requires additional verification. Please try again.')
  }

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-md space-y-6">
      <div className="text-center">
        <p className="text-sm text-gray-500">{campaignTitle}</p>
        <p className="mt-1 text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
          {formatCurrency(amount)}
        </p>
      </div>

      <Input
        label="Email"
        type="email"
        placeholder="email@example.com"
        value={email}
        onChange={e => setEmail(e.target.value)}
        autoComplete="email"
      />

      <div>
        <p className="mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">Payment method</p>
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-900">
          <div className="flex items-center gap-2 border-b border-gray-200 px-4 py-3 dark:border-gray-700">
            <CreditCardIcon className="h-5 w-5 text-gray-500" />
            <span className="text-sm font-medium">Card</span>
          </div>
          <div className="p-4">
            <PaymentElement
              options={{
                layout: 'tabs',
                wallets: { applePay: 'auto', googlePay: 'auto' },
              }}
            />
          </div>
        </div>
      </div>

      <Input
        label="Cardholder name"
        placeholder="Full name on card"
        value={cardholderName}
        onChange={e => setCardholderName(e.target.value)}
        autoComplete="cc-name"
      />

      <div className="w-full">
        <label htmlFor="stripe-country" className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
          Country or region
        </label>
        <select
          id="stripe-country"
          value={country}
          onChange={e => setCountry(e.target.value)}
          className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-gray-900 transition-all focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/50 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
        >
          {COUNTRIES.map(c => (
            <option key={c.code} value={c.code}>{c.name}</option>
          ))}
        </select>
      </div>

      {error && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600 dark:bg-red-950/30">{error}</p>
      )}

      <Button
        type="submit"
        size="lg"
        fullWidth
        isLoading={submitting}
        disabled={!stripe || !elements || submitting}
        className="!bg-[#0074d4] hover:!bg-[#0062b8]"
      >
        Pay {formatCurrency(amount)}
      </Button>
    </form>
  )
}

export default function StripeCheckoutForm(props: StripeCheckoutFormProps) {
  const [stripePromise, setStripePromise] = useState<Promise<Stripe | null> | null>(null)
  const [clientSecret, setClientSecret] = useState<string | null>(null)
  const [paymentReference, setPaymentReference] = useState('')
  const [donationId, setDonationId] = useState<string | undefined>()
  const [loading, setLoading] = useState(true)
  const [initError, setInitError] = useState<string | null>(null)
  const initKeyRef = useRef('')

  const intentKey = `${props.campaignId}-${props.amount}`

  useEffect(() => {
    getStripePublishableKey().then(key => {
      if (key) setStripePromise(loadStripe(key))
      else setInitError('Stripe is not configured. Add VITE_STRIPE_PUBLISHABLE_KEY.')
    })
  }, [])

  useEffect(() => {
    if (initKeyRef.current === intentKey) return
    initKeyRef.current = intentKey

    let cancelled = false
    setLoading(true)
    setInitError(null)
    setClientSecret(null)

    createPayment({
      campaign_id: props.campaignId,
      amount: props.amount,
      provider: 'stripe',
      customer_name: props.customerName,
      customer_email: props.customerEmail,
    })
      .then(result => {
        if (cancelled) return
        if (result.client_secret) {
          setClientSecret(result.client_secret)
          setPaymentReference(result.reference)
          setDonationId(result.donation_id)
        } else {
          setInitError(result.message || 'Could not start card payment.')
        }
      })
      .catch(() => {
        if (!cancelled) setInitError('Could not initialize payment. Please try again.')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => { cancelled = true }
  }, [intentKey, props.campaignId, props.amount, props.customerName, props.customerEmail])

  const appearance = useMemo(() => ({
    theme: 'stripe' as const,
    variables: {
      colorPrimary: '#0074d4',
      borderRadius: '8px',
      fontFamily: 'system-ui, sans-serif',
    },
  }), [])

  if (initError) {
    return (
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
        {initError}
      </div>
    )
  }

  if (loading || !clientSecret || !stripePromise) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-12">
        <span className="inline-block h-8 w-8 animate-spin rounded-full border-2 border-gray-200 border-t-primary" />
        <p className="text-sm text-gray-500">Loading secure payment form...</p>
      </div>
    )
  }

  return (
    <Elements stripe={stripePromise} options={{ clientSecret, appearance }}>
      <StripePaymentFields
        amount={props.amount}
        campaignTitle={props.campaignTitle}
        customerName={props.customerName}
        customerEmail={props.customerEmail}
        paymentReference={paymentReference}
        donationId={donationId}
        onSuccess={props.onSuccess}
      />
    </Elements>
  )
}
