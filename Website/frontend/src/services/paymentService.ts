import api from '@/lib/api'

export type PaymentProvider = 'stripe' | 'zaad' | 'edahab' | 'bank'

export type PaymentStatus =
  | 'pending'
  | 'processing'
  | 'paid'
  | 'failed'
  | 'cancelled'
  | 'refunded'
  | 'expired'

export interface PaymentRecord {
  id: string
  reference: string
  provider: PaymentProvider
  provider_display: string
  transaction_id: string
  amount: number
  currency: string
  status: PaymentStatus
  status_display: string
  phone_number?: string
  email?: string
  metadata?: Record<string, unknown>
  created_at: string
  updated_at: string
  paid_at?: string
}

export interface CheckoutData {
  campaign_id: number | string
  amount: number
  provider: PaymentProvider
  customer_name: string
  customer_email: string
  customer_phone?: string
  is_anonymous?: boolean
  message?: string
  transfer_reference?: string
  success_url?: string
  cancel_url?: string
}

export interface CheckoutResult {
  payment_id: string
  reference: string
  order_number?: string
  donation_id?: string
  transaction_id?: string
  client_secret?: string
  checkout_url?: string
  status: string
  message?: string
  requires_action?: boolean
  payment?: PaymentRecord
}

export interface VerifyResult {
  status: string
  verified: boolean
  payment: PaymentRecord
}

export interface WalletCheckoutData {
  campaign_id: number | string
  amount: number
  customer_name: string
  customer_email: string
  is_anonymous?: boolean
  message?: string
}

export interface WalletValidateResult {
  valid: boolean
  session_id?: string
  phone?: string
  masked_phone?: string
  message: string
}

export interface WalletPinResult {
  valid: boolean
  otp_sent?: boolean
  masked_phone?: string
  message: string
  dev_otp?: string
}

export interface WalletPayResult {
  success: boolean
  message: string
  reference?: string
  payment_id?: string
  donation_id?: string
  receipt_number?: string
  status?: string
}

export async function validateWalletNumber(
  provider: 'zaad' | 'edahab',
  phone: string,
): Promise<WalletValidateResult> {
  try {
    const { data } = await api.post<WalletValidateResult>('/payments/mobile/validate/', { provider, phone })
    return data
  } catch (err: unknown) {
    const res = (err as { response?: { data?: WalletValidateResult } })?.response?.data
    return res ?? { valid: false, message: 'Could not validate number' }
  }
}

export async function verifyWalletPin(sessionId: string, pin: string): Promise<WalletPinResult> {
  try {
    const { data } = await api.post<WalletPinResult>('/payments/mobile/verify-pin/', {
      session_id: sessionId,
      pin,
    })
    return data
  } catch (err: unknown) {
    const res = (err as { response?: { data?: WalletPinResult } })?.response?.data
    return res ?? { valid: false, message: 'PIN verification failed' }
  }
}

export async function verifyWalletOtpAndPay(
  sessionId: string,
  otp: string,
  checkout: WalletCheckoutData,
): Promise<WalletPayResult> {
  try {
    const { data } = await api.post<WalletPayResult>('/payments/mobile/verify-otp/', {
      session_id: sessionId,
      otp,
      ...checkout,
    })
    return data
  } catch (err: unknown) {
    const res = (err as { response?: { data?: WalletPayResult } })?.response?.data
    return res ?? { success: false, message: 'Payment failed' }
  }
}

export async function resendWalletOtp(sessionId: string): Promise<WalletPinResult> {
  try {
    const { data } = await api.post<WalletPinResult>('/payments/mobile/resend-otp/', { session_id: sessionId })
    return data
  } catch (err: unknown) {
    const res = (err as { response?: { data?: WalletPinResult } })?.response?.data
    return res ?? { valid: false, message: 'Could not resend code' }
  }
}

export async function createPayment(data: CheckoutData): Promise<CheckoutResult> {
  const { data: result } = await api.post<CheckoutResult>('/payments/create/', data)
  return result
}

export async function verifyPayment(params: { payment_id?: string; reference?: string }): Promise<VerifyResult> {
  const { data } = await api.post<VerifyResult>('/payments/verify/', params)
  return data
}

export async function confirmSandboxPayment(reference: string): Promise<VerifyResult> {
  const { data } = await api.post<VerifyResult>('/payments/sandbox/confirm/', { reference })
  return data
}

export async function getPaymentHistory(page = 1): Promise<{ results: PaymentRecord[]; count: number }> {
  const { data } = await api.get('/payments/history/', { params: { page } })
  return data
}

export async function getStripePublishableKey(): Promise<string> {
  const envKey = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || ''
  if (envKey) return envKey
  try {
    const { data } = await api.get<{ publishable_key: string }>('/payments/stripe/config/')
    return data.publishable_key || ''
  } catch {
    return ''
  }
}

export function pollPaymentStatus(
  reference: string,
  onUpdate: (result: VerifyResult) => void,
  intervalMs = 3000,
  maxAttempts = 40,
): () => void {
  let attempts = 0
  let stopped = false

  const poll = async () => {
    if (stopped || attempts >= maxAttempts) return
    attempts += 1
    try {
      const result = await verifyPayment({ reference })
      onUpdate(result)
      if (result.verified && (result.status === 'paid' || result.status === 'failed' || result.status === 'cancelled')) {
        stopped = true
        return
      }
    } catch {
      // continue polling
    }
    if (!stopped) setTimeout(poll, intervalMs)
  }

  poll()
  return () => { stopped = true }
}
