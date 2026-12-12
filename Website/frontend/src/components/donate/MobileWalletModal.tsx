import { useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  XMarkIcon,
  ShieldCheckIcon,
  LockClosedIcon,
  CheckCircleIcon,
  ArrowPathIcon,
  DevicePhoneMobileIcon,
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
    btn: '!bg-green-600 hover:!bg-green-700 shadow-green-600/25',
    inputBorder: 'border-green-100 dark:border-green-900/40',
    variant: 'zaad' as const,
  },
  edahab: {
    label: 'eDahab',
    header: 'bg-gradient-to-br from-orange-500 to-orange-600',
    badge: 'eD',
    accent: 'text-orange-500',
    ring: 'bg-orange-100 dark:bg-orange-900/30',
    btn: '!bg-orange-500 hover:!bg-orange-600 shadow-orange-500/25',
    inputBorder: 'border-orange-100 dark:border-orange-900/40',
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
  const [otpShakeTrigger, setOtpShakeTrigger] = useState(0)
  const [pinSuccess, setPinSuccess] = useState(false)
  const [otpPaying, setOtpPaying] = useState(false)

  const pinSubmittedRef = useRef(false)
  const otpSubmittedRef = useRef(false)
  const pinInputRef = useRef<CodeInputHandle>(null)
  const otpInputRef = useRef<CodeInputHandle>(null)
  const prevOpenRef = useRef(false)

  useEffect(() => {
    if (open && !prevOpenRef.current) {
      setStep('pin')
      setPin('')
      setOtp('')
      setError('')
      setCountdown(0)
      setDevOtp('')
      setPinShakeTrigger(0)
      setOtpShakeTrigger(0)
      setPinSuccess(false)
      setOtpPaying(false)
      pinSubmittedRef.current = false
      otpSubmittedRef.current = false
    }
    prevOpenRef.current = open
  }, [open])

  useEffect(() => {
    if (!open) return undefined
    const t = setTimeout(() => {
      if (step === 'pin') pinInputRef.current?.focusFirst()
      if (step === 'otp') otpInputRef.current?.focusFirst()
    }, 200)
    return () => clearTimeout(t)
  }, [open, step])

  useEffect(() => {
    if (countdown <= 0) return undefined
    const t = setTimeout(() => setCountdown(c => c - 1), 1000)
    return () => clearTimeout(t)
  }, [countdown])

  const handlePinChange = (next: string) => {
    const digits = next.replace(/\D/g, '').slice(0, 4)
    setPin(digits)
    if (error) setError('')
    if (digits.length < 4) {
      pinSubmittedRef.current = false
      setPinSuccess(false)
      return
    }
    if (pinSubmittedRef.current || loading || pinSuccess || step !== 'pin') return
    pinSubmittedRef.current = true
    handlePinSubmit(digits)
  }

  const resetPinAfterError = (message: string) => {
    setError(message)
    setPin('')
    setPinSuccess(false)
    pinSubmittedRef.current = false
    setPinShakeTrigger(t => t + 1)
    setLoading(false)
    requestAnimationFrame(() => pinInputRef.current?.focusFirst())
  }

  const handlePinSubmit = async (pinValue: string) => {
    if (pinValue.length !== 4) return
    setLoading(true)
    setError('')
    try {
      const result = await verifyWalletPin(sessionId, pinValue)
      if (result.valid) {
        setPinSuccess(true)
        setLoading(false)
        setTimeout(() => {
          setStep('otp')
          setOtp('')
          setDevOtp(result.dev_otp ?? '')
          setCountdown(60)
          setPinSuccess(false)
          otpSubmittedRef.current = false
        }, 900)
        return
      }
      resetPinAfterError(result.message || 'Incorrect PIN. Please try again.')
    } catch {
      resetPinAfterError('Incorrect PIN. Please try again.')
    }
  }

  const handleOtpChange = (next: string) => {
    const digits = next.replace(/\D/g, '').slice(0, 6)
    setOtp(digits)
    if (error) setError('')
    if (digits.length < 6) {
      otpSubmittedRef.current = false
    }
  }

  const resetOtpAfterError = (message: string) => {
    setError(message)
    setOtp('')
    setOtpPaying(false)
    otpSubmittedRef.current = false
    setOtpShakeTrigger(t => t + 1)
    setLoading(false)
    requestAnimationFrame(() => otpInputRef.current?.focusFirst())
  }

  const handleOtpPay = async () => {
    if (otp.length !== 6 || otpSubmittedRef.current || loading || otpPaying) return
    otpSubmittedRef.current = true
    setOtpPaying(true)
    setLoading(true)
    setError('')
    try {
      const result = await verifyWalletOtpAndPay(sessionId, otp, checkoutData)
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
        resetOtpAfterError(result.message || 'Invalid verification code. Please try again.')
      }
    } catch {
      resetOtpAfterError('Invalid verification code. Please try again.')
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
        setOtpPaying(false)
        requestAnimationFrame(() => otpInputRef.current?.focusFirst())
      } else {
        setError(result.message)
      }
    } catch {
      setError('Could not resend code')
    } finally {
      setLoading(false)
    }
  }

  const goBackToPin = () => {
    setStep('pin')
    setOtp('')
    setError('')
    setOtpPaying(false)
    otpSubmittedRef.current = false
    pinSubmittedRef.current = false
    requestAnimationFrame(() => pinInputRef.current?.focusFirst())
  }

  useEffect(() => {
    if (!open) return undefined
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
        className="fixed inset-0 z-[9999] flex min-h-dvh w-screen items-center justify-center p-3 sm:p-4"
      >
        <div
          className="absolute inset-0 min-h-dvh w-full bg-black/60 backdrop-blur-xl"
          onClick={onClose}
          aria-hidden
        />

        <motion.div
          initial={{ scale: 0.92, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.92, opacity: 0, y: 20 }}
          transition={{ type: 'spring', damping: 26, stiffness: 320 }}
          className="relative z-10 max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-3xl bg-white shadow-2xl dark:bg-gray-900"
          role="dialog"
          aria-modal="true"
          aria-labelledby="wallet-modal-title"
          onClick={e => e.stopPropagation()}
        >
          <div className={cn('relative px-5 pb-5 pt-7 text-center text-white sm:px-6 sm:pb-6 sm:pt-8', cfg.header)}>
            <button
              type="button"
              onClick={onClose}
              disabled={loading || step === 'success'}
              className="absolute right-2.5 top-2.5 inline-flex h-11 w-11 items-center justify-center rounded-full text-white/80 transition hover:bg-white/20 hover:text-white disabled:opacity-40"
              aria-label="Back to phone number"
            >
              <XMarkIcon className="h-5 w-5" />
            </button>

            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/20 shadow-inner backdrop-blur-sm sm:h-16 sm:w-16">
              <span className="text-xl font-black tracking-tight sm:text-2xl">{cfg.badge}</span>
            </div>
            <h2 id="wallet-modal-title" className="text-lg font-bold">{cfg.label} Payment</h2>
            <p className="mt-0.5 font-mono text-sm tracking-wider text-white/90">{maskedPhone}</p>
            <p className="mt-2 text-xs text-white/70">
              Amount: <span className="font-bold text-white">{formatCurrency(checkoutData.amount)}</span>
            </p>
          </div>

          <div className="relative px-4 py-6 sm:px-6 sm:py-8">
            {step === 'pin' && (
              <div className="space-y-5">
                <StepIntro
                  icon={LockClosedIcon}
                  ringClass={cfg.ring}
                  accentClass={cfg.accent}
                  title="Enter Your PIN"
                  subtitle={`Enter your 4-digit ${cfg.label} PIN to authorize this payment`}
                />

                <InputPanel borderClass={cfg.inputBorder} dimmed={loading && !pinSuccess}>
                  <CodeInput
                    ref={pinInputRef}
                    length={4}
                    value={pin}
                    onChange={handlePinChange}
                    error={!!error}
                    locked={loading || pinSuccess}
                    success={pinSuccess}
                    autoFocus
                    variant={cfg.variant}
                    shakeTrigger={pinShakeTrigger}
                  />
                </InputPanel>

                {loading && !pinSuccess && (
                  <StatusLine icon="spinner" accentClass={cfg.accent} text="Verifying PIN..." />
                )}
                {pinSuccess && (
                  <StatusLine icon="success" text="PIN verified ✓" />
                )}
                {error && !loading && (
                  <p className="text-center text-sm font-medium text-red-500" role="alert">{error}</p>
                )}
              </div>
            )}

            {step === 'otp' && (
              <div className="space-y-5">
                <StepIntro
                  icon={ShieldCheckIcon}
                  ringClass={cfg.ring}
                  accentClass={cfg.accent}
                  title="Verification Code"
                  subtitle="Enter the 6-digit code sent to your phone"
                />

                <div className="flex items-center justify-center gap-2 rounded-xl border border-gray-100 bg-gray-50 px-3 py-2 text-sm dark:border-gray-800 dark:bg-gray-900/50">
                  <DevicePhoneMobileIcon className={cn('h-4 w-4', cfg.accent)} />
                  <span className="font-mono font-semibold text-gray-700 dark:text-gray-300">{maskedPhone}</span>
                </div>

                <InputPanel borderClass={cfg.inputBorder} dimmed={otpPaying}>
                  <CodeInput
                    ref={otpInputRef}
                    length={6}
                    value={otp}
                    onChange={handleOtpChange}
                    error={!!error}
                    locked={otpPaying}
                    autoFocus
                    compact
                    variant={cfg.variant}
                    shakeTrigger={otpShakeTrigger}
                  />
                </InputPanel>

                {import.meta.env.DEV && devOtp && (
                  <div className="rounded-xl border border-amber-200/80 bg-gradient-to-r from-amber-50 to-amber-50/50 px-4 py-2.5 text-center dark:border-amber-900/40 dark:from-amber-950/40 dark:to-amber-950/20">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-700/80 dark:text-amber-400/80">
                      Sandbox demo
                    </p>
                    <p className="mt-0.5 font-mono text-sm font-bold text-amber-900 dark:text-amber-200">
                      {devOtp}
                    </p>
                  </div>
                )}

                {otpPaying && (
                  <StatusLine icon="spinner" accentClass={cfg.accent} text="Processing payment..." />
                )}

                {error && !otpPaying && (
                  <p className="text-center text-sm font-medium text-red-500" role="alert">{error}</p>
                )}

                <Button
                  size="lg"
                  fullWidth
                  className={cn('shadow-lg', cfg.btn)}
                  onClick={handleOtpPay}
                  disabled={otp.length !== 6 || otpPaying}
                  isLoading={otpPaying}
                >
                  Pay {formatCurrency(checkoutData.amount)}
                </Button>

                <div className="flex items-center justify-between border-t border-gray-100 pt-3 text-xs dark:border-gray-800">
                  <button
                    type="button"
                    onClick={goBackToPin}
                    disabled={otpPaying}
                    className="inline-flex min-h-11 items-center px-2 font-medium text-gray-500 transition hover:text-gray-800 disabled:opacity-40 dark:hover:text-gray-200"
                  >
                    ← Change PIN
                  </button>
                  <button
                    type="button"
                    onClick={handleResendOtp}
                    disabled={countdown > 0 || otpPaying}
                    className={cn(
                      'inline-flex min-h-11 items-center px-2 font-semibold transition disabled:opacity-40',
                      countdown > 0 ? 'text-gray-400' : cfg.accent,
                    )}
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
                Secured by {cfg.label} & E-cawi
              </p>
            </div>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>,
    document.body,
  )
}

function StepIntro({
  icon: Icon,
  ringClass,
  accentClass,
  title,
  subtitle,
}: {
  icon: typeof LockClosedIcon
  ringClass: string
  accentClass: string
  title: string
  subtitle: string
}) {
  return (
    <div className="text-center">
      <div className={cn('mx-auto flex h-12 w-12 items-center justify-center rounded-full', ringClass)}>
        <Icon className={cn('h-6 w-6', accentClass)} />
      </div>
      <h3 className="mt-4 text-lg font-bold text-gray-900 dark:text-white">{title}</h3>
      <p className="mt-1.5 text-sm text-gray-500">{subtitle}</p>
    </div>
  )
}

function InputPanel({
  borderClass,
  dimmed,
  children,
}: {
  borderClass: string
  dimmed?: boolean
  children: ReactNode
}) {
  return (
    <div className={cn(
      'mx-auto max-w-sm rounded-2xl border-2 bg-gray-50/80 px-3 py-5 sm:px-4 sm:py-6 dark:bg-gray-800/50',
      borderClass,
      dimmed && 'opacity-95',
    )}>
      {children}
    </div>
  )
}

function StatusLine({
  icon,
  text,
  accentClass,
}: {
  icon: 'spinner' | 'success'
  text: string
  accentClass?: string
}) {
  return (
    <motion.p
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        'flex items-center justify-center gap-2 text-sm font-medium',
        icon === 'success' ? 'text-green-600 dark:text-green-400' : 'text-gray-600 dark:text-gray-300',
      )}
    >
      {icon === 'spinner' ? (
        <ArrowPathIcon className={cn('h-4 w-4 animate-spin', accentClass)} />
      ) : (
        <CheckCircleIcon className="h-5 w-5" />
      )}
      {text}
    </motion.p>
  )
}
