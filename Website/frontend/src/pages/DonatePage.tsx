import { Link, useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import toast from 'react-hot-toast'
import {
  ArrowLeftIcon, LockClosedIcon, ChevronLeftIcon,
} from '@heroicons/react/24/outline'
import SEOHead from '@/components/layout/SEOHead'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import ProgressBar from '@/components/ui/ProgressBar'
import CheckoutStepper, { CHECKOUT_STEPS } from '@/components/donate/CheckoutStepper'
import PaymentMethodSelector, { PAYMENT_METHODS } from '@/components/donate/PaymentMethodSelector'
import DonationNotificationPreview from '@/components/donate/DonationNotificationPreview'
import DonationSuccessView from '@/components/donate/DonationSuccessView'
import { useAuth } from '@/contexts/AuthContext'
import { getCampaign } from '@/services/campaignService'
import { createDonation, refreshCampaignAfterDonation } from '@/services/donationService'
import { confirmSandboxPayment, pollPaymentStatus } from '@/services/paymentService'
import { formatCurrency, getImageUrl } from '@/lib/utils'
import type { PaymentMethod } from '@/types'

const PRESETS = [5, 10, 25, 50, 100]

export default function DonatePage() {
  const { slug } = useParams<{ slug: string }>()
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { user } = useAuth()
  const queryClient = useQueryClient()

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
  const [guestEmailTouched, setGuestEmailTouched] = useState(false)
  const [guestSubmitAttempted, setGuestSubmitAttempted] = useState(false)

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

  const handlePaymentSuccess = useCallback((result: {
    receipt_number?: string
    donation_id?: string
    reference?: string
  }) => {
    setReceipt(result.receipt_number ?? result.donation_id ?? result.reference ?? 'PAID')
    toast.success('Payment successful!')
    if (slug) {
      void refreshCampaignAfterDonation(queryClient, slug, finalAmount)
    }
  }, [slug, finalAmount, queryClient])

  const phoneError = useMemo(() => {
    if (!paymentMethod || paymentMethod === 'bank' || paymentMethod === 'stripe') return undefined
    if (!paymentPhone.trim()) return 'Phone number is required'
    if (paymentPhone.replace(/\D/g, '').length < 7) return 'Enter a valid phone number'
    return undefined
  }, [paymentPhone, paymentMethod])

  const guestEmailError = useMemo(() => {
    if (user) return undefined
    if (!guestEmailTouched && !guestSubmitAttempted) return undefined
    const email = guestEmail.trim()
    if (!email) return 'Email is required for guest donations'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return 'Enter a valid email address'
    return undefined
  }, [user, guestEmail, guestEmailTouched, guestSubmitAttempted])

  const guestCheckoutReady = useMemo(() => {
    if (user) return true
    const email = guestEmail.trim()
    return email.length > 0 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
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
        handlePaymentSuccess({ receipt_number: data.receipt_number ?? String(data.id) })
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
            handlePaymentSuccess({
              receipt_number: data.receipt_number ?? String(data.id),
            })
          } else if (result.status === 'failed' || result.status === 'cancelled') {
            setPaymentPending(false)
            toast.error('Payment failed.')
          }
        })
        return
      }
      if (payment.status === 'paid' || payment.status === 'processing') {
        handlePaymentSuccess({
          receipt_number: data.receipt_number ?? String(data.id),
        })
      }
    },
    onError: (err: unknown) => {
      const msg = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail
      toast.error(msg || 'Payment failed.')
    },
  })

  const handleDonate = () => {
    if (!user) {
      setGuestSubmitAttempted(true)
      if (!guestCheckoutReady) {
        toast.error(guestEmailError || 'Email is required for guest donations')
        return
      }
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
      <DonationSuccessView
        receipt={receipt}
        amount={finalAmount}
        campaign={campaign}
        paymentMethodLabel={selectedMethod?.label}
        donorName={donorInfo.customer_name}
        donorEmail={donorInfo.customer_email}
        phone={paymentPhone}
        sendEmail={sendEmailNotification}
        sendSms={sendSmsNotification}
        isGuest={!user}
        onBackToCampaign={() => navigate(`/campaigns/${slug}`)}
        onHome={() => navigate('/')}
      />
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <SEOHead title={`Checkout - ${campaign?.title || ''}`} />

      <div className="border-b border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
        <div className="mx-auto max-w-3xl px-4 py-3.5 sm:px-6 sm:py-4">
          <div className="flex items-center gap-3 sm:gap-4">
            <Link
              to={`/campaigns/${slug}`}
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-gray-200 text-gray-600 hover:border-primary hover:text-primary dark:border-gray-700"
              aria-label="Back"
            >
              <ArrowLeftIcon className="h-5 w-5" />
            </Link>
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-primary sm:text-xs">Secure Checkout</p>
              <h1 className="truncate text-lg font-bold sm:text-2xl">{t('donate.title')}</h1>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-3xl px-4 py-6 pb-12 sm:px-6 sm:py-8">
        {campaign && (
          <Card padding="md" className="mb-5 sm:mb-6">
            <div className="flex items-center gap-3">
              <img src={getImageUrl(campaign.cover_image)} alt="" className="h-14 w-14 shrink-0 rounded-xl object-cover sm:h-16 sm:w-16" />
              <div className="min-w-0 flex-1">
                <p className="truncate font-bold">{campaign.title}</p>
                <p className="text-xs text-gray-500 sm:text-sm">
                  {formatCurrency(campaign.raised_amount)} of {formatCurrency(campaign.goal_amount)}
                </p>
                <ProgressBar value={campaign.progress_percentage} className="mt-2" />
              </div>
            </div>
          </Card>
        )}

        <CheckoutStepper steps={CHECKOUT_STEPS} currentStep={step} className="mb-6 sm:mb-8" />

        <Card padding="md" className="sm:!p-8">
          <h2 className="mb-5 text-base font-bold sm:mb-6 sm:text-lg">{stepTitle}</h2>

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
                <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-5">
                  {PRESETS.map(preset => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => { setAmount(preset); setCustomAmount('') }}
                      className={`min-h-12 rounded-xl py-3 text-base font-bold transition-all ${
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
                <div className="flex justify-end border-t border-gray-100 pt-5 sm:pt-6 dark:border-gray-800">
                  <Button
                    size="lg"
                    disabled={finalAmount <= 0}
                    onClick={() => setStep(2)}
                    className="min-h-12 w-full sm:w-auto"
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
                <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-between sm:pt-6 dark:border-gray-800">
                  <Button variant="outline" onClick={() => setStep(1)} className="min-h-11 w-full sm:w-auto">
                    <ChevronLeftIcon className="mr-1 h-4 w-4" />
                    Back
                  </Button>
                  <Button size="lg" disabled={!paymentMethod} onClick={goToStep2Form} className="min-h-12 w-full sm:w-auto">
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
                  <div className="space-y-4 rounded-2xl border border-gray-200 bg-gray-50/80 p-4 sm:p-5 dark:border-gray-700 dark:bg-gray-900/50">
                    <div>
                      <p className="text-sm font-semibold text-gray-900 dark:text-white">Guest checkout</p>
                      <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                        Enter your details to receive a payment receipt. No account needed.
                      </p>
                    </div>
                    <Input
                      label="Your name"
                      placeholder="Full name"
                      value={guestName}
                      onChange={e => setGuestName(e.target.value)}
                      autoComplete="name"
                    />
                    <Input
                      label="Email"
                      type="email"
                      placeholder="you@example.com"
                      value={guestEmail}
                      onChange={e => setGuestEmail(e.target.value)}
                      onBlur={() => setGuestEmailTouched(true)}
                      error={guestEmailError}
                      autoComplete="email"
                      required
                    />
                    {(guestEmail.trim() || paymentPhone.replace(/\D/g, '').length >= 7) && (
                      <DonationNotificationPreview
                        email={guestEmail}
                        phone={paymentPhone}
                        sendEmail
                        sendSms
                        isGuest
                      />
                    )}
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
                  disabled={!campaign || isLoading || !!phoneError || !guestCheckoutReady}
                  paymentPending={paymentPending}
                  pendingMessage={pendingMessage}
                  walletCheckout={campaign ? {
                    campaign_id: campaign.id,
                    amount: finalAmount,
                    customer_name: donorInfo.customer_name,
                    customer_email: donorInfo.customer_email,
                  } : null}
                  onWalletSuccess={handlePaymentSuccess}
                  stripeCheckout={campaign && paymentMethod === 'stripe' ? {
                    campaignId: Number(campaign.id),
                    amount: finalAmount,
                    campaignTitle: campaign.title,
                    customerName: donorInfo.customer_name,
                    customerEmail: donorInfo.customer_email,
                  } : null}
                  onStripeSuccess={handlePaymentSuccess}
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
