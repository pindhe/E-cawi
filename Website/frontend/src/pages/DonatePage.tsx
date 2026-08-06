import { Link, useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { useEffect, useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import toast from 'react-hot-toast'
import {
  ArrowLeftIcon, HeartIcon, LockClosedIcon, ChevronLeftIcon,
} from '@heroicons/react/24/outline'
import SEOHead from '@/components/layout/SEOHead'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import ProgressBar from '@/components/ui/ProgressBar'
import CheckoutStepper, { CHECKOUT_STEPS } from '@/components/donate/CheckoutStepper'
import PaymentMethodSelector, { PAYMENT_METHODS } from '@/components/donate/PaymentMethodSelector'
import DonationNotificationPreview from '@/components/donate/DonationNotificationPreview'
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

  const [step, setStep] = useState(1)
  const [paymentPhase, setPaymentPhase] = useState<'select' | 'form'>('select')
  const [amount, setAmount] = useState<number>(10)
  const [customAmount, setCustomAmount] = useState('')
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod | null>(null)
  const [paymentPhone, setPaymentPhone] = useState('')
  const [transferReference, setTransferReference] = useState('')
  const [receipt, setReceipt] = useState<string | null>(null)
  const [paymentPending, setPaymentPending] = useState(false)
  const [pendingMessage, setPendingMessage] = useState('')
  const [guestName, setGuestName] = useState('')
  const [guestEmail, setGuestEmail] = useState('')

  const donorInfo = useMemo(() => ({
    customer_name: user
      ? (user.full_name || `${user.first_name ?? ''} ${user.last_name ?? ''}`.trim() || 'Donor')
      : (guestName.trim() || 'Guest Donor'),
    customer_email: user?.email || guestEmail.trim(),
  }), [user, guestName, guestEmail])

  const sendEmailNotification = user ? (user.email_notifications ?? true) : true
  const sendSmsNotification = user ? (user.sms_notifications ?? true) : true

  useEffect(() => {
    if (user?.phone) setPaymentPhone(user.phone)
  }, [user])

  const { data: campaign, isLoading } = useQuery({
    queryKey: ['campaign', slug],
    queryFn: () => getCampaign(slug!),
    enabled: !!slug,
  })

  const selectedMethod = PAYMENT_METHODS.find(m => m.id === paymentMethod)
  const finalAmount = customAmount ? parseFloat(customAmount) || 0 : amount

  const phoneError = useMemo(() => {
    if (!paymentMethod || paymentMethod === 'bank' || paymentMethod === 'stripe') return undefined
    if (!paymentPhone.trim()) return 'Phone number is required'
    if (paymentPhone.replace(/\D/g, '').length < 7) return 'Enter a valid phone number'
    return undefined
  }, [paymentPhone, paymentMethod])

  const guestEmailError = useMemo(() => {
    if (user) return undefined
    const email = guestEmail.trim()
    if (!email) return 'Email is required for guest donations'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return 'Enter a valid email address'
    return undefined
  }, [user, guestEmail])

  const donationMutation = useMutation({
    mutationFn: () => createDonation({
      campaign_id: campaign!.id,
      amount: finalAmount,
      payment_method: paymentMethod!,
      customer_name: donorInfo.customer_name,
      customer_email: donorInfo.customer_email,
      customer_phone: paymentPhone,
      transfer_reference: transferReference,
      ...(paymentMethod !== 'stripe' ? {
        success_url: `${window.location.origin}/campaigns/${slug}/donate?status=success`,
        cancel_url: `${window.location.origin}/campaigns/${slug}/donate?status=cancelled`,
      } : {}),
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
        setPaymentPending(true)
        setPendingMessage(payment.message || 'Approve the payment on your phone.')
        if (import.meta.env.DEV) {
          setTimeout(async () => {
            try { await confirmSandboxPayment(payment.reference!) } catch { /* noop */ }
          }, 3000)
        }
        pollPaymentStatus(payment.reference, (result) => {
          if (result.status === 'paid') {
            setPaymentPending(false)
            setReceipt(data.receipt_number ?? String(data.id))
            toast.success('Payment successful!')
          } else if (result.status === 'failed' || result.status === 'cancelled') {
            setPaymentPending(false)
            toast.error('Payment failed.')
          }
        })
        return
      }
      if (payment.status === 'paid' || payment.status === 'processing') {
        setReceipt(data.receipt_number ?? String(data.id))
        toast.success('Payment initiated!')
      }
    },
    onError: (err: unknown) => {
      const msg = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail
      toast.error(msg || 'Payment failed.')
    },
  })

  const handleDonate = () => {
    if (guestEmailError) {
      toast.error(guestEmailError)
      return
    }
    if (phoneError) {
      toast.error(phoneError)
      return
    }
    donationMutation.mutate()
  }

  const goToStep2Form = () => {
    if (!paymentMethod) {
      toast.error('Please select a payment method')
      return
    }
    setPaymentPhase('form')
  }

  const stepTitle = step === 1
    ? 'Select Donation Amount'
    : paymentPhase === 'select'
      ? 'Choose Payment Method'
      : 'Complete Payment'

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
              Your generosity makes a real difference.
            </p>
            <Card padding="lg">
              <div className="space-y-3 text-left text-sm">
                <div className="flex justify-between gap-4">
                  <span className="text-gray-500">Receipt</span>
                  <span className="font-mono font-semibold">{receipt}</span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-gray-500">Amount</span>
                  <span className="font-bold text-primary">{formatCurrency(finalAmount)}</span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-gray-500">Campaign</span>
                  <span className="text-right font-medium">{campaign?.title}</span>
                </div>
                {selectedMethod && (
                  <div className="flex justify-between gap-4">
                    <span className="text-gray-500">Method</span>
                    <span className="font-medium">{selectedMethod.label}</span>
                  </div>
                )}
              </div>
              <div className="mt-4 border-t border-gray-100 pt-4 dark:border-gray-800">
                <DonationNotificationPreview
                  email={donorInfo.customer_email}
                  phone={paymentPhone}
                  sendEmail={sendEmailNotification}
                  sendSms={sendSmsNotification}
                  isGuest={!user}
                  compact
                />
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
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <SEOHead title={`Checkout - ${campaign?.title || ''}`} />

      <div className="border-b border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
        <div className="mx-auto max-w-3xl px-4 py-4 sm:px-6">
          <div className="flex items-center gap-4">
            <Link
              to={`/campaigns/${slug}`}
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-gray-200 text-gray-600 hover:border-primary hover:text-primary dark:border-gray-700"
              aria-label="Back"
            >
              <ArrowLeftIcon className="h-5 w-5" />
            </Link>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-primary">Secure Checkout</p>
              <h1 className="text-xl font-bold sm:text-2xl">{t('donate.title')}</h1>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        {campaign && (
          <Card padding="md" className="mb-6">
            <div className="flex gap-3">
              <img src={getImageUrl(campaign.cover_image)} alt="" className="h-16 w-16 rounded-xl object-cover" />
              <div className="min-w-0 flex-1">
                <p className="truncate font-bold">{campaign.title}</p>
                <p className="text-sm text-gray-500">
                  {formatCurrency(campaign.raised_amount)} of {formatCurrency(campaign.goal_amount)}
                </p>
                <ProgressBar value={campaign.progress_percentage} className="mt-2" />
              </div>
            </div>
          </Card>
        )}

        <CheckoutStepper steps={CHECKOUT_STEPS} currentStep={step} className="mb-8" />

        <Card padding="lg">
          <h2 className="mb-6 text-lg font-bold">{stepTitle}</h2>

          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <p className="text-sm text-gray-500">Choose a preset or enter a custom amount</p>
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                  {PRESETS.map(preset => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => { setAmount(preset); setCustomAmount('') }}
                      className={`rounded-xl py-3.5 text-sm font-bold transition-all sm:text-base ${
                        amount === preset && !customAmount
                          ? 'bg-primary text-white shadow-lg shadow-primary/25'
                          : 'border-2 border-gray-200 bg-white hover:border-primary dark:border-gray-700 dark:bg-gray-900'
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
                <div className="flex justify-end border-t border-gray-100 pt-6 dark:border-gray-800">
                  <Button
                    size="lg"
                    disabled={finalAmount <= 0}
                    onClick={() => setStep(2)}
                  >
                    Continue →
                  </Button>
                </div>
              </motion.div>
            )}

            {step === 2 && paymentPhase === 'select' && (
              <motion.div
                key="step2-select"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <PaymentMethodSelector
                  phase="select"
                  value={paymentMethod}
                  onChange={setPaymentMethod}
                  phone={paymentPhone}
                  onPhoneChange={setPaymentPhone}
                  transferReference={transferReference}
                  onTransferReferenceChange={setTransferReference}
                  onContinue={goToStep2Form}
                />
                <div className="flex justify-between border-t border-gray-100 pt-6 dark:border-gray-800">
                  <Button variant="outline" onClick={() => setStep(1)}>
                    <ChevronLeftIcon className="mr-1 h-4 w-4" />
                    Back
                  </Button>
                  <Button size="lg" disabled={!paymentMethod} onClick={goToStep2Form}>
                    Continue →
                  </Button>
                </div>
              </motion.div>
            )}

            {step === 2 && paymentPhase === 'form' && (
              <motion.div
                key="step2-form"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                {!user && (
                  <div className="space-y-4 rounded-2xl border border-gray-200 bg-gray-50/80 p-4 dark:border-gray-700 dark:bg-gray-900/50">
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">Guest checkout</p>
                    <Input
                      label="Your name"
                      placeholder="Full name"
                      value={guestName}
                      onChange={e => setGuestName(e.target.value)}
                    />
                    <Input
                      label="Email"
                      type="email"
                      placeholder="you@example.com"
                      value={guestEmail}
                      onChange={e => setGuestEmail(e.target.value)}
                      error={guestEmailError}
                      required
                    />
                    <DonationNotificationPreview
                      email={guestEmail}
                      phone={paymentPhone}
                      sendEmail
                      sendSms
                      isGuest
                    />
                  </div>
                )}

                {user && (
                  <DonationNotificationPreview
                    email={donorInfo.customer_email}
                    phone={paymentPhone}
                    sendEmail={sendEmailNotification}
                    sendSms={sendSmsNotification}
                    isGuest={false}
                  />
                )}

                <PaymentMethodSelector
                  phase="form"
                  value={paymentMethod}
                  onChange={setPaymentMethod}
                  onBackToSelect={() => setPaymentPhase('select')}
                  phone={paymentPhone}
                  onPhoneChange={setPaymentPhone}
                  transferReference={transferReference}
                  onTransferReferenceChange={setTransferReference}
                  onContinue={handleDonate}
                  continueLabel="Pay Now"
                  isLoading={donationMutation.isPending}
                  disabled={!campaign || isLoading || !!phoneError || !!guestEmailError}
                  paymentPending={paymentPending}
                  pendingMessage={pendingMessage}
                  walletCheckout={campaign ? {
                    campaign_id: campaign.id,
                    amount: finalAmount,
                    customer_name: donorInfo.customer_name,
                    customer_email: donorInfo.customer_email,
                  } : null}
                  onWalletSuccess={(result) => {
                    setReceipt(result.receipt_number ?? result.donation_id ?? result.reference ?? 'PAID')
                    toast.success('Payment successful!')
                  }}
                  stripeCheckout={campaign && paymentMethod === 'stripe' ? {
                    campaignId: Number(campaign.id),
                    amount: finalAmount,
                    campaignTitle: campaign.title,
                    customerName: donorInfo.customer_name,
                    customerEmail: donorInfo.customer_email,
                  } : null}
                  onStripeSuccess={(result) => {
                    setReceipt(result.receipt_number ?? result.donation_id ?? result.reference ?? 'PAID')
                    toast.success('Payment successful!')
                  }}
                  walletDisplay={campaign ? {
                    amount: finalAmount,
                    campaignTitle: campaign.title,
                  } : null}
                />

                <div className="flex justify-between border-t border-gray-100 pt-6 dark:border-gray-800">
                  <Button variant="outline" onClick={() => setPaymentPhase('select')}>
                    <ChevronLeftIcon className="mr-1 h-4 w-4" />
                    Back
                  </Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </Card>

        <Card padding="md" className="mt-6 border-primary/20 bg-gradient-to-br from-primary/5 to-transparent">
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-500">Donation total</span>
            <span className="text-xl font-bold text-primary">{formatCurrency(finalAmount)}</span>
          </div>
          {selectedMethod && step === 2 && (
            <p className="mt-1 text-xs text-gray-500">via {selectedMethod.label}</p>
          )}
          <p className="mt-3 flex items-center gap-1.5 text-xs text-gray-500">
            <LockClosedIcon className="h-3.5 w-3.5" />
            Encrypted & secure · 100% goes to the campaign
          </p>
        </Card>
      </div>
    </div>
  )
}
