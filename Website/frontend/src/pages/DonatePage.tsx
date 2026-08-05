import { Link, useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import {
  ArrowLeftIcon, HeartIcon, LockClosedIcon,
} from '@heroicons/react/24/outline'
import SEOHead from '@/components/layout/SEOHead'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import Textarea from '@/components/ui/Textarea'
import ProgressBar from '@/components/ui/ProgressBar'
import PaymentMethodSelector, { PAYMENT_METHODS } from '@/components/donate/PaymentMethodSelector'
import { useAuth } from '@/contexts/AuthContext'
import { getCampaign } from '@/services/campaignService'
import { createDonation } from '@/services/donationService'
import { confirmSandboxPayment, pollPaymentStatus } from '@/services/paymentService'
import { formatCurrency, getImageUrl } from '@/lib/utils'
import type { PaymentMethod } from '@/types'

const PRESETS = [5, 10, 25, 50, 100]

export default function DonatePage() {
  const { slug } = useParams<{ slug: string }>()
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [amount, setAmount] = useState<number>(10)
  const [customAmount, setCustomAmount] = useState('')
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('zaad')
  const [customerName, setCustomerName] = useState(user?.full_name || `${user?.first_name || ''} ${user?.last_name || ''}`.trim())
  const [customerEmail, setCustomerEmail] = useState(user?.email || '')
  const [paymentPhone, setPaymentPhone] = useState(user?.phone || '')
  const [transferReference, setTransferReference] = useState('')
  const [isAnonymous, setIsAnonymous] = useState(false)
  const [message, setMessage] = useState('')
  const [receipt, setReceipt] = useState<string | null>(null)
  const [paymentReference, setPaymentReference] = useState<string | null>(null)
  const [paymentPending, setPaymentPending] = useState(false)
  const [pendingMessage, setPendingMessage] = useState('')

  useEffect(() => {
    if (user) {
      setCustomerName(user.full_name || `${user.first_name} ${user.last_name}`.trim())
      setCustomerEmail(user.email)
      if (user.phone) setPaymentPhone(user.phone)
    }
  }, [user])

  const { data: campaign, isLoading } = useQuery({
    queryKey: ['campaign', slug],
    queryFn: () => getCampaign(slug!),
    enabled: !!slug,
  })

  const selectedMethod = PAYMENT_METHODS.find(m => m.id === paymentMethod)!
  const finalAmount = customAmount ? parseFloat(customAmount) || 0 : amount

  const phoneError = useMemo(() => {
    if (paymentMethod === 'bank' || paymentMethod === 'stripe') return undefined
    if (!paymentPhone.trim()) return 'Phone number is required for this payment method'
    if (paymentPhone.replace(/\D/g, '').length < 7) return 'Enter a valid phone number'
    return undefined
  }, [paymentPhone, paymentMethod])

  const emailError = useMemo(() => {
    if (!customerEmail.trim()) return 'Email is required'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail)) return 'Enter a valid email'
    return undefined
  }, [customerEmail])

  const nameError = useMemo(() => {
    if (!customerName.trim()) return 'Full name is required'
    return undefined
  }, [customerName])

  const donationMutation = useMutation({
    mutationFn: () => createDonation({
      campaign_id: campaign!.id,
      amount: finalAmount,
      payment_method: paymentMethod,
      is_anonymous: isAnonymous,
      message,
      customer_name: customerName,
      customer_email: customerEmail,
      customer_phone: paymentPhone,
      transfer_reference: transferReference,
      success_url: `${window.location.origin}/campaigns/${slug}/donate?status=success`,
      cancel_url: `${window.location.origin}/campaigns/${slug}/donate?status=cancelled`,
    }),
    onSuccess: async (data) => {
      const payment = data.payment
      if (!payment) {
        setReceipt(data.receipt_number ?? String(data.id))
        toast.success('Donation successful!')
        return
      }

      if (payment.checkout_url) {
        window.location.href = payment.checkout_url
        return
      }

      if (payment.requires_action && payment.reference) {
        setPaymentReference(payment.reference)
        setPaymentPending(true)
        setPendingMessage(payment.message || 'Approve the payment on your phone.')

        if (import.meta.env.DEV) {
          toast('Sandbox: simulating mobile payment...', { icon: '📱' })
          setTimeout(async () => {
            try {
              await confirmSandboxPayment(payment.reference!)
              toast.success('Sandbox payment confirmed!')
            } catch {
              toast.error('Sandbox confirmation failed')
            }
          }, 3000)
        }

        pollPaymentStatus(payment.reference, (result) => {
          if (result.status === 'paid') {
            setPaymentPending(false)
            setReceipt(data.receipt_number ?? String(data.id))
            toast.success('Payment successful!')
          } else if (result.status === 'failed' || result.status === 'cancelled') {
            setPaymentPending(false)
            toast.error('Payment failed or was cancelled.')
          }
        })
        return
      }

      if (payment.status === 'paid' || payment.status === 'processing') {
        setReceipt(data.receipt_number ?? String(data.id))
        toast.success('Payment initiated successfully!')
      }
    },
    onError: (err: unknown) => {
      const msg = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail
      toast.error(msg || 'Payment failed. Please try again.')
    },
  })

  const handleDonate = () => {
    if (finalAmount <= 0) {
      toast.error('Please enter a valid donation amount')
      return
    }
    if (nameError || emailError) {
      toast.error(nameError || emailError || 'Please fill in all required fields')
      return
    }
    if (phoneError) {
      toast.error(phoneError)
      return
    }
    donationMutation.mutate()
  }

  if (receipt) {
    return (
      <div className="min-h-screen bg-white dark:bg-gray-950">
        <div className="mx-auto max-w-lg px-4 py-16 text-center">
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
            <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-primary/10">
              <HeartIcon className="h-10 w-10 text-primary" />
            </div>
            <h1 className="mb-2 text-3xl font-bold">Thank You!</h1>
            <p className="mb-8 text-gray-600 dark:text-gray-400">
              Your generosity makes a real difference. Invoice and receipt have been sent to your email.
            </p>
            <Card padding="lg">
              <div className="space-y-3 text-left text-sm">
                <div className="flex justify-between gap-4">
                  <span className="text-gray-500">Receipt</span>
                  <span className="font-mono font-semibold">{receipt}</span>
                </div>
                {paymentReference && (
                  <div className="flex justify-between gap-4">
                    <span className="text-gray-500">Payment Ref</span>
                    <span className="font-mono text-xs">{paymentReference}</span>
                  </div>
                )}
                <div className="flex justify-between gap-4">
                  <span className="text-gray-500">Amount</span>
                  <span className="font-bold text-primary">{formatCurrency(finalAmount)}</span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-gray-500">Campaign</span>
                  <span className="text-right font-medium">{campaign?.title}</span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-gray-500">Method</span>
                  <span className="font-medium">{selectedMethod.label}</span>
                </div>
              </div>
            </Card>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Button variant="outline" onClick={() => navigate(`/campaigns/${slug}`)}>Back to Campaign</Button>
              <Button onClick={() => navigate('/')}>Home</Button>
            </div>
          </motion.div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950">
      <SEOHead title={`Checkout - ${campaign?.title || ''}`} />

      <div className="border-b border-gray-200 bg-gray-50 dark:border-gray-800 dark:bg-gray-900/50">
        <div className="mx-auto flex max-w-5xl items-center gap-4 px-4 py-4 sm:px-6">
          <Link
            to={`/campaigns/${slug}`}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-gray-200 text-gray-600 transition hover:border-primary hover:text-primary dark:border-gray-700 dark:text-gray-400"
            aria-label="Back to campaign"
          >
            <ArrowLeftIcon className="h-5 w-5" />
          </Link>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">Secure Checkout</p>
            <h1 className="text-xl font-bold sm:text-2xl">{t('donate.title')}</h1>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:py-10">
        <div className="grid gap-8 lg:grid-cols-5">
          <div className="space-y-6 lg:col-span-3">
            {campaign && (
              <Card padding="lg" className="overflow-hidden">
                <div className="flex gap-4">
                  <img
                    src={getImageUrl(campaign.cover_image)}
                    alt=""
                    className="h-24 w-24 shrink-0 rounded-xl object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <h2 className="font-bold leading-snug">{campaign.title}</h2>
                    <p className="mt-1 text-sm text-gray-500">
                      {formatCurrency(campaign.raised_amount)} raised of {formatCurrency(campaign.goal_amount)}
                    </p>
                    <div className="mt-3">
                      <ProgressBar value={campaign.progress_percentage} />
                    </div>
                  </div>
                </div>
              </Card>
            )}

            <Card padding="lg" className="space-y-8">
              <section>
                <h3 className="mb-4 font-semibold">Customer Information</h3>
                <div className="space-y-4">
                  <Input
                    label="Full Name"
                    placeholder="Your full name"
                    value={customerName}
                    onChange={e => setCustomerName(e.target.value)}
                    error={nameError}
                  />
                  <Input
                    label="Email"
                    type="email"
                    placeholder="you@example.com"
                    value={customerEmail}
                    onChange={e => setCustomerEmail(e.target.value)}
                    error={emailError}
                  />
                  <Input
                    label="Phone Number"
                    type="tel"
                    placeholder="e.g. 63 456 7890"
                    value={paymentPhone}
                    onChange={e => setPaymentPhone(e.target.value)}
                  />
                </div>
              </section>

              <section className="border-t border-gray-100 pt-8 dark:border-gray-800">
                <h3 className="mb-4 font-semibold">{t('donate.amount')}</h3>
                <div className="mb-4 grid grid-cols-3 gap-2 sm:grid-cols-5">
                  {PRESETS.map(preset => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => { setAmount(preset); setCustomAmount('') }}
                      className={`rounded-xl py-3 text-sm font-bold transition-all sm:text-base ${
                        amount === preset && !customAmount
                          ? 'bg-primary text-white shadow-lg shadow-primary/25'
                          : 'border border-gray-200 hover:border-primary dark:border-gray-700'
                      }`}
                    >
                      ${preset}
                    </button>
                  ))}
                </div>
                <Input
                  type="number"
                  label={t('donate.custom')}
                  placeholder="Enter custom amount"
                  value={customAmount}
                  onChange={e => setCustomAmount(e.target.value)}
                  min={1}
                />
              </section>

              <section className="border-t border-gray-100 pt-8 dark:border-gray-800">
                <PaymentMethodSelector
                  value={paymentMethod}
                  onChange={setPaymentMethod}
                  phone={paymentPhone}
                  onPhoneChange={setPaymentPhone}
                  transferReference={transferReference}
                  onTransferReferenceChange={setTransferReference}
                  phoneError={phoneError}
                  onContinue={handleDonate}
                  continueLabel="Pay Now"
                  isLoading={donationMutation.isPending}
                  disabled={finalAmount <= 0 || !campaign || isLoading || !!phoneError || !!emailError || !!nameError}
                  paymentPending={paymentPending}
                  pendingMessage={pendingMessage}
                  walletCheckout={campaign ? {
                    campaign_id: campaign.id,
                    amount: finalAmount,
                    customer_name: customerName,
                    customer_email: customerEmail,
                    is_anonymous: isAnonymous,
                    message,
                  } : null}
                  onWalletSuccess={(result) => {
                    setPaymentReference(result.reference ?? null)
                    setReceipt(result.receipt_number ?? result.donation_id ?? result.reference ?? 'PAID')
                    toast.success('Payment successful!')
                  }}
                />
              </section>

              <section className="space-y-4 border-t border-gray-100 pt-8 dark:border-gray-800">
                <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-gray-200 p-4 transition hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-800/50">
                  <input
                    type="checkbox"
                    checked={isAnonymous}
                    onChange={e => setIsAnonymous(e.target.checked)}
                    className="h-5 w-5 rounded accent-primary"
                  />
                  <div>
                    <span className="font-medium">{t('donate.anonymous')}</span>
                    <p className="text-xs text-gray-500">Your name won&apos;t appear on the public donor list</p>
                  </div>
                </label>
                <Textarea
                  label={t('donate.message')}
                  placeholder="Leave an encouraging message for the campaign owner..."
                  value={message}
                  onChange={e => setMessage(e.target.value)}
                  rows={3}
                />
              </section>
            </Card>
          </div>

          <aside className="lg:col-span-2">
            <div className="sticky top-24 space-y-4">
              <Card padding="lg" className="border-primary/20 bg-gradient-to-br from-primary/5 to-transparent backdrop-blur-sm">
                <h3 className="mb-4 font-bold">Order Summary</h3>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between gap-4">
                    <span className="text-gray-500">Product</span>
                    <span className="text-right font-medium">{campaign?.title || 'Donation'}</span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-gray-500">Quantity</span>
                    <span className="font-semibold">1</span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-gray-500">Price</span>
                    <span className="font-semibold">{formatCurrency(finalAmount)}</span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-gray-500">Tax</span>
                    <span className="font-semibold">$0</span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-gray-500">Discount</span>
                    <span className="font-semibold">$0</span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-gray-500">Platform fee</span>
                    <span className="font-semibold text-green-600">$0</span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-gray-500">Payment</span>
                    <span className="font-semibold">{selectedMethod.label}</span>
                  </div>
                  <div className="border-t border-gray-200 pt-3 dark:border-gray-700">
                    <div className="flex justify-between gap-4 text-lg">
                      <span className="font-bold">Total</span>
                      <span className="font-bold text-primary">{formatCurrency(finalAmount)}</span>
                    </div>
                  </div>
                </div>

                <p className="mt-6 flex items-center justify-center gap-1.5 text-xs text-gray-500">
                  <LockClosedIcon className="h-3.5 w-3.5" />
                  Encrypted & secure payment
                </p>
              </Card>

              <Card padding="md" className="text-sm text-gray-600 dark:text-gray-400">
                <p className="font-medium text-gray-900 dark:text-white">100% goes to the campaign</p>
                <p className="mt-1">Caawi charges zero platform fees. Your full donation supports the cause.</p>
              </Card>
            </div>
          </aside>
        </div>
      </div>
    </div>
  )
}
