import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import {
  ShareIcon,
  FlagIcon,
  UserGroupIcon,
  ClockIcon,
  HeartIcon,
  CheckBadgeIcon,
} from '@heroicons/react/24/outline'
import Button from '@/components/ui/Button'
import { formatCurrency, copyCampaignLink, cn } from '@/lib/utils'
import type { Campaign } from '@/types'
import toast from 'react-hot-toast'

interface CampaignDonateCardProps {
  campaign: Campaign
  slug: string
  onReport: () => void
  className?: string
  compact?: boolean
}

export default function CampaignDonateCard({ campaign, slug, onReport, className, compact }: CampaignDonateCardProps) {
  const { t } = useTranslation()
  const canDonate = campaign.status === 'approved' && campaign.days_left > 0
  const isNew = campaign.donor_count === 0 && campaign.raised_amount === 0

  const handleShare = async () => {
    await copyCampaignLink(campaign.slug)
    toast.success('Campaign link copied!')
  }

  return (
    <div className={cn(
      'overflow-hidden rounded-2xl border border-gray-200/80 bg-white shadow-xl dark:border-gray-700/80 dark:bg-gray-900',
      !compact && 'lg:sticky lg:top-24',
      className,
    )}>
      {/* Funding header */}
      <div className="relative overflow-hidden bg-gradient-to-br from-primary via-primary to-brand-heart px-5 pb-5 pt-5 text-white">
        <div className="pointer-events-none absolute -right-6 -top-6 h-28 w-28 rounded-full bg-white/10" />
        <div className="pointer-events-none absolute -bottom-4 left-1/3 h-20 w-20 rounded-full bg-white/5" />

        <p className="text-xs font-semibold uppercase tracking-wider text-white/80">
          Support this cause
        </p>

        <p className="mt-2 text-3xl font-bold tracking-tight">
          {formatCurrency(campaign.raised_amount)}
        </p>
        <p className="mt-0.5 text-sm text-white/75">raised of {formatCurrency(campaign.goal_amount)} goal</p>

        {/* Progress on red background */}
        <div className="mt-4">
          <div className="mb-1.5 flex items-center justify-between text-xs font-medium">
            <span className="text-white/80">{campaign.progress_percentage}% funded</span>
            <span className="text-white/80">{formatCurrency(campaign.remaining_amount)} to go</span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-black/20">
            <div
              className="h-full rounded-full bg-white transition-all duration-700 ease-out"
              style={{ width: `${Math.min(100, campaign.progress_percentage)}%` }}
            />
          </div>
        </div>

        <div className="mt-4 flex gap-4 border-t border-white/15 pt-4 text-sm">
          <span className="flex items-center gap-1.5 text-white/90">
            <UserGroupIcon className="h-4 w-4 shrink-0" />
            <strong className="font-semibold text-white">{campaign.donor_count}</strong>
            {t('campaign.donors')}
          </span>
          <span className="flex items-center gap-1.5 text-white/90">
            <ClockIcon className="h-4 w-4 shrink-0" />
            <strong className="font-semibold text-white">{campaign.days_left}</strong>
            {t('campaign.daysLeft')}
          </span>
        </div>
      </div>

      {/* Actions */}
      <div className="space-y-3 p-5">
        {isNew && canDonate && (
          <div className="flex items-center gap-2 rounded-xl border border-primary/20 bg-primary/5 px-3 py-2.5 text-sm text-primary">
            <HeartIcon className="h-4 w-4 shrink-0" />
            <span>Be the first to support this campaign</span>
          </div>
        )}

        {canDonate ? (
          <Link to={`/campaigns/${slug}/donate`} className="block">
            <Button
              fullWidth
              size="lg"
              className="!bg-white !text-primary hover:!bg-white/95 !shadow-lg !shadow-black/10 dark:!bg-white dark:hover:!bg-gray-100"
            >
              {t('campaign.donate')}
            </Button>
          </Link>
        ) : (
          <div className="rounded-xl bg-gray-100 px-4 py-3 text-center text-sm font-medium text-gray-600 dark:bg-gray-800 dark:text-gray-400">
            {campaign.status !== 'approved'
              ? 'This campaign is not accepting donations yet'
              : 'This campaign has ended'}
          </div>
        )}

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={handleShare}
            className={cn(
              'flex items-center justify-center gap-2 rounded-xl border border-gray-200 px-3 py-2.5',
              'text-sm font-medium text-gray-700 transition hover:border-primary/40 hover:bg-primary/5 hover:text-primary',
              'dark:border-gray-700 dark:text-gray-300 dark:hover:border-primary/40 dark:hover:bg-primary/10',
            )}
          >
            <ShareIcon className="h-4 w-4" />
            {t('campaign.share')}
          </button>
          <button
            type="button"
            onClick={onReport}
            className={cn(
              'flex items-center justify-center gap-2 rounded-xl border border-gray-200 px-3 py-2.5',
              'text-sm font-medium text-gray-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600',
              'dark:border-gray-700 dark:text-gray-400 dark:hover:border-red-900/50 dark:hover:bg-red-950/30 dark:hover:text-red-400',
            )}
          >
            <FlagIcon className="h-4 w-4" />
            {t('campaign.report')}
          </button>
        </div>

        {campaign.is_verified && (
          <div className="flex items-center gap-2 rounded-xl bg-gray-50 px-3 py-2.5 text-xs text-gray-600 dark:bg-gray-800/60 dark:text-gray-400">
            <CheckBadgeIcon className="h-4 w-4 shrink-0 text-primary" />
            Verified · Secure via ZAAD, eDahab & Stripe
          </div>
        )}

        {!compact && (campaign.phone_number || campaign.zaad_number || campaign.edahab_number || campaign.bank_account) && (
          <div className="rounded-xl border border-gray-100 bg-gray-50/80 px-3 py-3 dark:border-gray-800 dark:bg-gray-800/40">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">Direct payment</p>
            <dl className="space-y-1.5 text-sm">
              {campaign.phone_number && (
                <div className="flex justify-between gap-2">
                  <dt className="text-gray-500">Phone</dt>
                  <dd className="font-medium text-gray-900 dark:text-white">{campaign.phone_number}</dd>
                </div>
              )}
              {campaign.zaad_number && (
                <div className="flex justify-between gap-2">
                  <dt className="text-gray-500">ZAAD</dt>
                  <dd className="font-medium text-gray-900 dark:text-white">{campaign.zaad_number}</dd>
                </div>
              )}
              {campaign.edahab_number && (
                <div className="flex justify-between gap-2">
                  <dt className="text-gray-500">eDahab</dt>
                  <dd className="font-medium text-gray-900 dark:text-white">{campaign.edahab_number}</dd>
                </div>
              )}
              {campaign.bank_account && (
                <div className="flex justify-between gap-2">
                  <dt className="text-gray-500">Bank</dt>
                  <dd className="font-medium text-gray-900 dark:text-white">{campaign.bank_account}</dd>
                </div>
              )}
            </dl>
          </div>
        )}
      </div>
    </div>
  )
}
