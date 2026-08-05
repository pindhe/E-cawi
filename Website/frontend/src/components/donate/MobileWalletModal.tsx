import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  XMarkIcon,
  ShieldCheckIcon,
  LockClosedIcon,
  CheckCircleIcon,
  ArrowPathIcon,
} from '@heroicons/react/24/outline'
import CodeInput, { type CodeInputHandle } from '@/components/donate/CodeInput'
import Button from '@/components/ui/Button'
import {
  verifyWalletPin,
  verifyWalletOtpAndPay,
  resendWalletOtp,
  type WalletCheckoutData,
} from '@/services/paymentService'
import { cn, formatCurrency } from '@/lib/utils'

type WalletStep = 'pin' | 'otp' | 'success'

const PROVIDER_CONFIG = {
  zaad: {
    label: 'ZAAD',
    header: 'bg-gradient-to-br from-green-600 to-green-700',
    badge: 'Z',
    accent: 'text-green-600',
    ring: 'bg-green-100 dark:bg-green-900/30',
    variant: 'zaad' as const,
  },
  edahab: {
    label: 'eDahab',
    header: 'bg-gradient-to-br from-orange-500 to-orange-600',
    badge: 'eD',
    accent: 'text-orange-500',
    ring: 'bg-orange-100 dark:bg-orange-900/30',
    variant: 'edahab' as const,
  },
}

interface MobileWalletModalProps {
  open: boolean
  provider: 'zaad' | 'edahab'
  sessionId: string
  maskedPhone: string
  checkoutData: WalletCheckoutData
  onClose: () => void
  onSuccess: (result: { reference?: string; donation_id?: string; receipt_number?: string }) => void
}

export default function MobileWalletModal({
  open,
  provider,
  sessionId,
  maskedPhone,
  checkoutData,
  onClose,
  onSuccess,
}: MobileWalletModalProps) {
  const cfg = PROVIDER_CONFIG[provider]
  const [step, setStep] = useState<WalletStep>('pin')
  const [pin, setPin] = useState('')
  const [otp, setOtp] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [countdown, setCountdown] = useState(0)
  const [devOtp, setDevOtp] = useState('')
  const [pinShakeTrigger, setPinShakeTrigger] = useState(0)

  const pinSubmittedRef = useRef(false)
  const otpSubmittedRef = useRef(false)
  const pinInputRef = useRef<CodeInputHandle>(null)

  useEffect(() => {
    if (open) {
      setStep('pin')
      setPin('')
      setOtp('')
      setError('')
      setCountdown(0)
      setDevOtp('')
      setPinShakeTrigger(0)
      pinSubmittedRef.current = false
      otpSubmittedRef.current = false
    }
  }, [open, sessionId])

  useEffect(() => {
    if (countdown <= 0) return
    const t = setTimeout(() => setCountdown(c => c - 1), 1000)
    return () => clearTimeout(t)
  }, [countdown])

  useEffect(() => {
    if (pin.length === 4 && !pinSubmittedRef.current && !loading && step === 'pin') {
      pinSubmittedRef.current = true
      handlePinSubmit(pin)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pin])

  const resetPinAfterError = (message: string) => {
    setError(message)
    setPin('')
    pinSubmittedRef.current = false
    setPinShakeTrigger(t => t + 1)
    requestAnimationFrame(() => pinInputRef.current?.focusFirst())
  }

  const handlePinSubmit = async (pinValue: string) => {
    setLoading(true)
    setError('')
    try {
      const result = await verifyWalletPin(sessionId, pinValue)
      if (result.valid) {
        setStep('otp')
        setOtp('')
        setDevOtp(result.dev_otp ?? '')
        setCountdown(60)
        otpSubmittedRef.current = false
      } else {
        resetPinAfterError(result.message || 'Incorrect PIN. Please try again.')
      }
    } catch {
      resetPinAfterError('Incorrect PIN. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleOtpSubmit = async (otpValue: string) => {
    setLoading(true)
    setError('')
    try {
      const result = await verifyWalletOtpAndPay(sessionId, otpValue, checkoutData)
      if (result.success) {
        setStep('success')
        setTimeout(() => {
          onSuccess({
            reference: result.reference,
            donation_id: result.donation_id,
            receipt_number: result.receipt_number,
          })
        }, 1500)
      } else {
        setError(result.message)
        setOtp('')
        otpSubmittedRef.current = false
      }
    } catch {
      setError('Invalid code. Please try again.')
      setOtp('')
      otpSubmittedRef.current = false
    } finally {
      setLoading(false)
    }
  }

  const handleResendOtp = async () => {
    if (countdown > 0 || loading) return
    setLoading(true)
    setError('')
    try {
      const result = await resendWalletOtp(sessionId)
      if (result.valid) {
        setCountdown(60)
        setOtp('')
        setDevOtp(result.dev_otp ?? devOtp)
        otpSubmittedRef.current = false
      } else {
        setError(result.message)
      }
    } catch {
      setError('Could not resend code')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = prev }
  }, [open])

  if (!open) return null

  return createPortal(
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[9999] flex min-h-screen w-screen items-center justify-center"
        style={{ margin: 0, top: 0, left: 0, right: 0, bottom: 0 }}
      >
        <div
          className="absolute inset-0 min-h-screen w-full bg-black/60 backdrop-blur-xl"
          onClick={onClose}
          aria-hidden
        />

        <motion.div
          initial={{ scale: 0.92, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.92, opacity: 0, y: 20 }}
          transition={{ type: 'spring', damping: 26, stiffness: 320 }}
          className="relative z-10 mx-4 w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl dark:bg-gray-900"
          role="dialog"
          aria-modal="true"
          aria-labelledby="wallet-modal-title"
          onClick={e => e.stopPropagation()}
        >
          {/* Header */}
          <div className={cn('relative px-6 pb-6 pt-8 text-center text-white', cfg.header)}>
            <button
              type="button"
              onClick={onClose}
              disabled={loading || step === 'success'}
              className="absolute right-3 top-3 rounded-full p-1.5 text-white/80 transition hover:bg-white/20 hover:text-white disabled:opacity-40"
              aria-label="Back to phone number"
              title="Back to phone number"
            >
              <XMarkIcon className="h-5 w-5" />
            </button>

            <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-white/20 shadow-inner backdrop-blur-sm">
              <span className="text-2xl font-black tracking-tight">{cfg.badge}</span>
            </div>
            <h2 id="wallet-modal-title" className="text-lg font-bold">{cfg.label} Payment</h2>
            <p className="mt-0.5 font-mono text-sm tracking-wider text-white/90">{maskedPhone}</p>
            <p className="mt-2 text-xs text-white/70">
              Amount: <span className="font-bold text-white">{formatCurrency(checkoutData.amount)}</span>
            </p>
          </div>

          {/* Body */}
          <div className="relative px-6 py-8">
            {loading && step === 'otp' && (
              <div className="absolute inset-0 z-10 flex items-center justify-center rounded-b-3xl bg-white/80 backdrop-blur-sm dark:bg-gray-900/80">
                <div className="flex flex-col items-center gap-2">
                  <ArrowPathIcon className={cn('h-8 w-8 animate-spin', cfg.accent)} />
                  <p className="text-sm text-gray-500">Processing payment...</p>
                </div>
              </div>
            )}

            {step === 'pin' && (
              <div className="space-y-5">
                <div className="text-center">
                  <div className={cn('mx-auto flex h-12 w-12 items-center justify-center rounded-full', cfg.ring)}>
                    <LockClosedIcon className={cn('h-6 w-6', cfg.accent)} />
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-gray-900 dark:text-white">Enter Your PIN</h3>
                  <p className="mt-1.5 text-sm text-gray-500">
                    Enter your 4-digit {cfg.label} PIN to authorize this payment
                  </p>
                </div>

                <div className={cn(
                  'mx-auto max-w-xs rounded-2xl border-2 bg-gray-50/80 px-4 py-6 dark:bg-gray-800/50',
                  provider === 'zaad' ? 'border-green-100 dark:border-green-900/40' : 'border-orange-100 dark:border-orange-900/40',
                  loading && 'opacity-90',
                )}>
                  <CodeInput
                    ref={pinInputRef}
                    length={4}
                    value={pin}
                    onChange={next => {
                      setPin(next)
                      if (error) setError('')
                    }}
                    error={!!error}
                    disabled={loading}
                    autoFocus
                    variant={cfg.variant}
                    shakeTrigger={pinShakeTrigger}
                  />
                </div>

                {loading && (
                  <p className="flex items-center justify-center gap-2 text-sm font-medium text-gray-600 dark:text-gray-300">
                    <ArrowPathIcon className={cn('h-4 w-4 animate-spin', cfg.accent)} />
                    Verifying PIN...
                  </p>
                )}

                {error && !loading && (
                  <p className="text-center text-sm font-medium text-red-500" role="alert">
                    {error}
                  </p>
                )}
              </div>
            )}

            {step === 'otp' && (
              <div className="space-y-5">
                <div className="text-center">
                  <div className={cn('mx-auto flex h-12 w-12 items-center justify-center rounded-full', cfg.ring)}>
                    <ShieldCheckIcon className={cn('h-6 w-6', cfg.accent)} />
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-gray-900 dark:text-white">Verification Code</h3>
                  <p className="mt-1.5 text-sm text-gray-500">
                    Enter the 6-digit code sent to
                  </p>
                  <p className="mt-1 font-mono text-sm font-semibold text-gray-700 dark:text-gray-300">{maskedPhone}</p>
                </div>

                <div className={cn(
                  'mx-auto max-w-xs rounded-2xl border-2 bg-gray-50/80 px-4 py-6 dark:bg-gray-800/50',
                  provider === 'zaad' ? 'border-green-100 dark:border-green-900/40' : 'border-orange-100 dark:border-orange-900/40',
                )}>
                  <CodeInput
                    length={6}
                    value={otp}
                    onChange={setOtp}
                    error={!!error}
                    disabled={loading}
                    autoFocus
                    variant={cfg.variant}
                  />
                </div>

                {error && (
                  <p className="text-center text-sm font-medium text-red-500">{error}</p>
                )}

                {import.meta.env.DEV && devOtp && (
                  <p className="rounded-lg bg-amber-50 px-3 py-2 text-center text-xs text-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
                    Demo code: <span className="font-mono font-bold">{devOtp}</span>
                  </p>
                )}

                <Button
                  size="lg"
                  fullWidth
                  className={provider === 'zaad' ? '!bg-green-600 hover:!bg-green-700' : '!bg-orange-500 hover:!bg-orange-600'}
                  onClick={() => {
                    if (otpSubmittedRef.current || loading || otp.length !== 6) return
                    otpSubmittedRef.current = true
                    handleOtpSubmit(otp)
                  }}
                  disabled={otp.length !== 6 || loading}
                  isLoading={loading && step === 'otp'}
                >
                  Pay {formatCurrency(checkoutData.amount)}
                </Button>

                <div className="flex items-center justify-between text-xs text-gray-500">
                  <button
                    type="button"
                    onClick={() => { setStep('pin'); setPin(''); setOtp(''); setError(''); pinSubmittedRef.current = false }}
                    className="font-medium hover:text-gray-700 dark:hover:text-gray-300"
                  >
                    ← Change PIN
                  </button>
                  <button
                    type="button"
                    onClick={handleResendOtp}
                    disabled={countdown > 0 || loading}
                    className="font-medium text-primary disabled:opacity-40"
                  >
                    {countdown > 0 ? `Resend in ${countdown}s` : 'Resend code'}
                  </button>
                </div>
              </div>
            )}

            {step === 'success' && (
              <div className="py-4 text-center">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', damping: 12 }}
                  className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30"
                >
                  <CheckCircleIcon className="h-9 w-9 text-green-600" />
                </motion.div>
                <h3 className="mt-4 text-lg font-bold text-gray-900 dark:text-white">Payment Successful!</h3>
                <p className="mt-1 text-sm text-gray-500">
                  {formatCurrency(checkoutData.amount)} paid via {cfg.label}
                </p>
              </div>
            )}
          </div>

          {(step === 'pin' || step === 'otp') && (
            <div className="border-t border-gray-100 px-6 py-3 dark:border-gray-800">
              <p className="flex items-center justify-center gap-1.5 text-xs text-gray-400">
                <ShieldCheckIcon className="h-3.5 w-3.5" />
                Secured by {cfg.label} & ilacaawi
              </p>
            </div>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>,
    document.body,
  )
}
