import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import type { ComponentType } from 'react'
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
  const canDonate = campaign.status === 'approved' && campaign.days_left > 0 && !campaign.is_expired
  const isNew = campaign.donor_count === 0 && campaign.raised_amount === 0

  const handleShare = async () => {
    await copyCampaignLink(campaign.slug)
    toast.success('Campaign link copied!')
  }

  if (compact) {
    return (
      <div className={cn('space-y-2', className)}>
        {isNew && canDonate && (
          <div className="flex items-center gap-2 rounded-xl bg-primary/5 px-3 py-2 text-xs font-medium text-primary">
            <HeartIcon className="h-3.5 w-3.5 shrink-0" />
            <span>Be the first to support this campaign</span>
          </div>
        )}

        {canDonate && (
          <Link to={`/campaigns/${slug}/donate`} className="block">
            <Button fullWidth size="lg" className="min-h-12 rounded-[14px] text-base font-semibold">
              {t('campaign.donate')}
            </Button>
          </Link>
        )}

        <div className="grid grid-cols-2 gap-2">
          <ActionButton icon={ShareIcon} label={t('campaign.share')} onClick={handleShare} />
          <ActionButton icon={FlagIcon} label={t('campaign.report')} onClick={onReport} variant="muted" />
        </div>

        {campaign.is_verified && (
          <p className="flex items-center justify-center gap-1 pt-0.5 text-center text-[10px] text-gray-500">
            <CheckBadgeIcon className="h-3 w-3 shrink-0 text-primary" />
            Verified · Secure payments
          </p>
        )}
      </div>
    )
  }

  return (
    <div className={cn(
      'overflow-hidden rounded-[18px] border border-gray-200/80 bg-white shadow-[0_2px_16px_rgba(0,0,0,0.06)] dark:border-gray-700/80 dark:bg-gray-900 dark:shadow-[0_2px_16px_rgba(0,0,0,0.25)] lg:sticky lg:top-20',
      className,
    )}>
      <div className="relative overflow-hidden bg-gradient-to-br from-primary via-primary to-brand-heart px-4 pb-4 pt-4 text-white md:px-5 md:pb-5 md:pt-5">
        <div className="pointer-events-none absolute -right-6 -top-6 h-28 w-28 rounded-full bg-white/10" />

        <p className="text-[10px] font-semibold uppercase tracking-wider text-white/80 md:text-xs">
          Support this cause
        </p>

        <p className="mt-1.5 text-2xl font-bold tracking-tight md:mt-2 md:text-3xl">
          {formatCurrency(campaign.raised_amount)}
        </p>
        <p className="mt-0.5 text-xs text-white/75 md:text-sm">raised of {formatCurrency(campaign.goal_amount)} goal</p>

        <div className="mt-3 md:mt-4">
          <div className="mb-1.5 flex items-center justify-between text-[11px] font-medium md:text-xs">
            <span className="text-white/80">{campaign.progress_percentage}% funded</span>
            <span className="text-white/80">{formatCurrency(campaign.remaining_amount)} to go</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-black/20 md:h-2.5">
            <div
              className="h-full rounded-full bg-white transition-all duration-700 ease-out"
              style={{ width: `${Math.min(100, campaign.progress_percentage)}%` }}
            />
          </div>
        </div>

        <div className="mt-3 flex gap-4 border-t border-white/15 pt-3 text-xs md:mt-4 md:pt-4 md:text-sm">
          <span className="flex items-center gap-1.5 text-white/90">
            <UserGroupIcon className="h-3.5 w-3.5 shrink-0 md:h-4 md:w-4" />
            <strong className="font-semibold text-white">{campaign.donor_count}</strong>
            {t('campaign.donors')}
          </span>
          <span className="flex items-center gap-1.5 text-white/90">
            <ClockIcon className="h-3.5 w-3.5 shrink-0 md:h-4 md:w-4" />
            <strong className="font-semibold text-white">{campaign.days_left}</strong>
            {t('campaign.daysLeft')}
          </span>
        </div>
      </div>

      <div className="space-y-2.5 p-3 md:space-y-3 md:p-5">
        {isNew && canDonate && (
          <div className="flex items-center gap-2 rounded-xl border border-primary/20 bg-primary/5 px-3 py-2 text-xs text-primary md:py-2.5 md:text-sm">
            <HeartIcon className="h-3.5 w-3.5 shrink-0 md:h-4 md:w-4" />
            <span>Be the first to support this campaign</span>
          </div>
        )}

        {canDonate ? (
          <Link to={`/campaigns/${slug}/donate`} className="block">
            <Button
              fullWidth
              size="lg"
              className="min-h-12 rounded-[14px] !bg-white !text-primary hover:!bg-white/95 !shadow-lg !shadow-black/10 dark:!bg-white dark:hover:!bg-gray-100"
            >
              {t('campaign.donate')}
            </Button>
          </Link>
        ) : (
          <div className="rounded-xl bg-gray-100 px-3 py-2.5 text-center text-xs font-medium text-gray-600 md:px-4 md:py-3 md:text-sm dark:bg-gray-800 dark:text-gray-400">
            {campaign.status !== 'approved'
              ? 'This campaign is not accepting donations yet'
              : 'This campaign has ended'}
          </div>
        )}

        <div className="grid grid-cols-2 gap-2">
          <ActionButton icon={ShareIcon} label={t('campaign.share')} onClick={handleShare} bordered />
          <ActionButton icon={FlagIcon} label={t('campaign.report')} onClick={onReport} variant="muted" bordered />
        </div>

        {campaign.is_verified && (
          <div className="flex items-center gap-2 rounded-xl bg-gray-50 px-3 py-2 text-[11px] text-gray-600 md:py-2.5 md:text-xs dark:bg-gray-800/60 dark:text-gray-400">
            <CheckBadgeIcon className="h-3.5 w-3.5 shrink-0 text-primary md:h-4 md:w-4" />
            Verified · Secure via ZAAD, eDahab & Stripe
          </div>
        )}

        {(campaign.phone_number || campaign.zaad_number || campaign.edahab_number || campaign.bank_account) && (
          <div className="rounded-xl border border-gray-100 bg-gray-50/80 px-3 py-2.5 dark:border-gray-800 dark:bg-gray-800/40 md:py-3">
            <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wide text-gray-500 md:mb-2 md:text-xs">Direct payment</p>
            <dl className="space-y-1 text-xs md:space-y-1.5 md:text-sm">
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

function ActionButton({
  icon: Icon,
  label,
  onClick,
  variant = 'default',
  bordered = false,
}: {
  icon: ComponentType<{ className?: string }>
  label: string
  onClick: () => void
  variant?: 'default' | 'muted'
  bordered?: boolean
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'flex min-h-12 w-full items-center justify-center gap-1.5 rounded-[14px] px-3 text-sm font-medium transition active:scale-[0.98]',
        bordered
          ? 'border border-gray-200 dark:border-gray-700'
          : 'bg-gray-100 dark:bg-gray-800/60',
        variant === 'muted'
          ? 'text-gray-600 hover:bg-red-50 hover:text-red-600 dark:text-gray-400 dark:hover:bg-red-950/30 dark:hover:text-red-400'
          : 'text-gray-700 hover:border-primary/40 hover:bg-primary/5 hover:text-primary dark:text-gray-300 dark:hover:bg-primary/10',
      )}
    >
      <Icon className="h-4 w-4 shrink-0" />
      {label}
    </button>
  )
}
