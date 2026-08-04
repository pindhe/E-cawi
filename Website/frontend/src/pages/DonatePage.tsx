import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { useState } from 'react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import SEOHead from '../components/layout/SEOHead'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import Textarea from '../components/ui/Textarea'
import { getCampaign } from '../services/campaignService'
import { createDonation } from '../services/donationService'
import { formatCurrency, getImageUrl } from '../lib/utils'
import type { PaymentMethod } from '../types'

const PRESETS = [1, 5, 10, 20, 50]
const PAYMENT_METHODS: { id: PaymentMethod; label: string; icon: string }[] = [
  { id: 'zaad', label: 'ZAAD', icon: '📱' },
  { id: 'edahab', label: 'eDahab', icon: '💳' },
  { id: 'premier', label: 'Premier Wallet', icon: '🏦' },
  { id: 'bank', label: 'Bank Transfer', icon: '🏛️' },
]

export default function DonatePage() {
  const { slug } = useParams<{ slug: string }>()
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [amount, setAmount] = useState<number>(10)
  const [customAmount, setCustomAmount] = useState('')
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('zaad')
  const [isAnonymous, setIsAnonymous] = useState(false)
  const [message, setMessage] = useState('')
  const [receipt, setReceipt] = useState<string | null>(null)

  const { data: campaign } = useQuery({
    queryKey: ['campaign', slug],
    queryFn: () => getCampaign(slug!),
    enabled: !!slug,
  })

  const donationMutation = useMutation({
    mutationFn: () => createDonation({
      campaign_id: campaign!.id,
      amount: customAmount ? parseFloat(customAmount) : amount,
      payment_method: paymentMethod,
      is_anonymous: isAnonymous,
      message,
    }),
    onSuccess: (data) => {
      setReceipt(data.receipt_number ?? data.id)
      toast.success('Donation successful!')
    },
    onError: () => toast.error('Donation failed'),
  })

  const finalAmount = customAmount ? parseFloat(customAmount) || 0 : amount

  if (receipt) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center">
        <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
          <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6"><span className="text-4xl text-primary">✓</span></div>
          <h1 className="text-2xl font-bold mb-2">Thank You!</h1>
          <p className="text-gray-600 dark:text-gray-400 mb-6">Your donation has been received.</p>
          <Card>
            <div className="space-y-2 text-left">
              <div className="flex justify-between"><span>Receipt</span><span className="font-mono font-semibold">{receipt}</span></div>
              <div className="flex justify-between"><span>Amount</span><span className="font-bold text-primary">{formatCurrency(finalAmount)}</span></div>
              <div className="flex justify-between"><span>Campaign</span><span>{campaign?.title}</span></div>
              <div className="flex justify-between"><span>Method</span><span className="capitalize">{paymentMethod}</span></div>
            </div>
          </Card>
          <div className="flex gap-3 mt-6 justify-center">
            <Button variant="outline" onClick={() => navigate(`/campaigns/${slug}`)}>Back to Campaign</Button>
            <Button onClick={() => navigate('/')}>Home</Button>
          </div>
        </motion.div>
      </div>
    )
  }

  return (
    <>
      <SEOHead title={`Donate - ${campaign?.title || ''}`} />
      <div className="max-w-3xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">{t('donate.title')}</h1>
        {campaign && (
          <Card className="mb-6 flex gap-4 items-center">
            <img src={getImageUrl(campaign.cover_image)} alt="" className="w-20 h-20 rounded-xl object-cover" />
            <div>
              <h2 className="font-semibold">{campaign.title}</h2>
              <p className="text-sm text-gray-500">{formatCurrency(campaign.raised_amount)} raised of {formatCurrency(campaign.goal_amount)}</p>
            </div>
          </Card>
        )}
        <Card className="space-y-6">
          <div>
            <h3 className="font-semibold mb-3">{t('donate.amount')}</h3>
            <div className="grid grid-cols-5 gap-2 mb-3">
              {PRESETS.map(preset => (
                <button key={preset} type="button" onClick={() => { setAmount(preset); setCustomAmount('') }} className={`py-3 rounded-xl font-semibold transition-all ${amount === preset && !customAmount ? 'bg-primary text-white shadow-lg' : 'border border-gray-200 dark:border-gray-700 hover:border-primary'}`}>${preset}</button>
              ))}
            </div>
            <Input type="number" label={t('donate.custom')} placeholder="Enter custom amount" value={customAmount} onChange={e => setCustomAmount(e.target.value)} min={1} />
          </div>
          <div>
            <h3 className="font-semibold mb-3">{t('donate.payment')}</h3>
            <div className="grid grid-cols-2 gap-3">
              {PAYMENT_METHODS.map(method => (
                <button key={method.id} type="button" onClick={() => setPaymentMethod(method.id)} className={`p-4 rounded-xl border-2 transition-all flex items-center gap-3 ${paymentMethod === method.id ? 'border-primary bg-primary/5' : 'border-gray-200 dark:border-gray-700'}`}>
                  <span className="text-2xl">{method.icon}</span><span className="font-medium">{method.label}</span>
                </button>
              ))}
            </div>
          </div>
          <label className="flex items-center gap-3 cursor-pointer">
            <input type="checkbox" checked={isAnonymous} onChange={e => setIsAnonymous(e.target.checked)} className="w-5 h-5 rounded accent-primary" />
            <span>{t('donate.anonymous')}</span>
          </label>
          <Textarea label={t('donate.message')} placeholder="Leave an encouraging message..." value={message} onChange={e => setMessage(e.target.value)} />
          <div className="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-4">
            <h3 className="font-semibold mb-3">{t('donate.summary')}</h3>
            <div className="flex justify-between text-lg"><span>Total</span><span className="font-bold text-primary">{formatCurrency(finalAmount)}</span></div>
          </div>
          <Button size="lg" fullWidth onClick={() => donationMutation.mutate()} isLoading={donationMutation.isPending} disabled={finalAmount <= 0 || !campaign}>{t('donate.confirm')}</Button>
        </Card>
      </div>
    </>
  )
}
