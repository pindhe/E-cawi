import { UserGroupIcon, ClockIcon, CalendarDaysIcon } from '@heroicons/react/24/outline'
import { useTranslation } from 'react-i18next'
import type { ReactNode } from 'react'
import Card from '@/components/ui/Card'
import ProgressBar from '@/components/ui/ProgressBar'
import { formatCurrency, formatDate, formatCompactStat, cn } from '@/lib/utils'
import type { Campaign } from '@/types'

interface FundingProgressCardProps {
  campaign: Campaign
  className?: string
  actions?: ReactNode
}

export default function FundingProgressCard({ campaign, className, actions }: FundingProgressCardProps) {
  const { t } = useTranslation()
  const avgDonation = campaign.donor_count > 0
    ? campaign.raised_amount / campaign.donor_count
    : 0
  const ended = campaign.days_left <= 0 || campaign.status === 'closed' || campaign.is_expired
  const inGrace = campaign.is_in_grace_period === true
  const progress = Math.min(100, Math.max(0, campaign.progress_percentage))

  const bannerMessage = inGrace
    ? campaign.grace_days_remaining === 0
      ? 'This campaign has expired and will be removed from public view soon.'
      : `This campaign has expired. It will be removed from public view in ${campaign.grace_days_remaining} day${campaign.grace_days_remaining === 1 ? '' : 's'}.`
    : ended
      ? 'This campaign has ended'
      : null

  return (
    <Card
      padding="none"
      className={cn('overflow-hidden rounded-[18px] shadow-[0_2px_16px_rgba(0,0,0,0.06)] dark:shadow-[0_2px_16px_rgba(0,0,0,0.25)]', className)}
    >
      {bannerMessage && (
        <div className={cn(
          'border-b px-3 py-2 text-center text-xs font-semibold md:px-4 md:py-2.5 md:text-sm',
          inGrace
            ? 'border-red-200/80 bg-red-50 text-red-800 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-200'
            : 'border-amber-200/80 bg-amber-50 text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-200',
        )}>
          {bannerMessage}
        </div>
      )}

      {/* Raised + progress */}
      <div className="p-3 md:p-5">
        <div className="flex items-end justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-500 md:text-[11px]">
              {t('campaign.raised')}
            </p>
            <p className="mt-0.5 text-2xl font-bold tracking-tight text-primary md:text-3xl">
              <span className="md:hidden">{formatCompactStat(campaign.raised_amount, 'currency')}</span>
              <span className="hidden md:inline">{formatCurrency(campaign.raised_amount)}</span>
            </p>
            <p className="mt-0.5 text-xs text-gray-500 md:text-sm">
              of{' '}
              <span className="font-semibold text-gray-800 dark:text-gray-200">
                <span className="md:hidden">{formatCompactStat(campaign.goal_amount, 'currency')}</span>
                <span className="hidden md:inline">{formatCurrency(campaign.goal_amount)}</span>
              </span>{' '}
              goal
            </p>
          </div>
          <div className="shrink-0 text-right">
            <p className="text-xl font-bold leading-none text-gray-900 dark:text-white md:text-2xl">{progress}%</p>
            <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-wide text-gray-500">funded</p>
          </div>
        </div>

        <ProgressBar value={progress} size="md" className="mt-3" showLabel={false} />
        <div className="mt-1.5 flex items-center justify-between text-[11px] text-gray-500 md:text-xs">
          <span>
            <span className="md:hidden">{formatCompactStat(campaign.remaining_amount, 'currency')}</span>
            <span className="hidden md:inline">{formatCurrency(campaign.remaining_amount)}</span>
            {' '}to go
          </span>
          <span>{campaign.donor_count} {t('campaign.donors')}</span>
        </div>
      </div>

      {/* Stats — 2 cols mobile, 4 cols desktop (768px+) */}
      <div className="grid grid-cols-2 gap-2 p-3 md:grid-cols-4 md:gap-0 md:border-t md:border-gray-100 md:p-0 dark:md:border-gray-800">
        <StatBox label={t('campaign.raised')} amount={campaign.raised_amount} highlight showZero compact />
        <StatBox label={t('campaign.goal')} amount={campaign.goal_amount} compact />
        <StatBox label="Remaining" amount={campaign.remaining_amount} compact />
        <StatBox label="Avg. donation" amount={avgDonation > 0 ? avgDonation : null} compact />
      </div>

      {/* Meta row */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-gray-100 bg-gray-50/80 px-3 py-2.5 text-[11px] text-gray-600 md:gap-x-6 md:px-5 md:py-3 md:text-xs dark:border-gray-800 dark:bg-gray-800/30 dark:text-gray-400">
        <span className="inline-flex items-center gap-1">
          <UserGroupIcon className="h-3.5 w-3.5 shrink-0 text-primary md:h-4 md:w-4" />
          <strong className="text-gray-900 dark:text-white">{campaign.donor_count}</strong>
          {t('campaign.donors')}
        </span>
        <span className="inline-flex items-center gap-1">
          <ClockIcon className="h-3.5 w-3.5 shrink-0 text-primary md:h-4 md:w-4" />
          <strong className="text-gray-900 dark:text-white">{Math.max(0, campaign.days_left)}</strong>
          {t('campaign.daysLeft')}
        </span>
        <span className="inline-flex min-w-0 items-center gap-1">
          <CalendarDaysIcon className="h-3.5 w-3.5 shrink-0 text-primary md:h-4 md:w-4" />
          <span className="truncate">
            Ends{' '}
            <strong className="text-gray-900 dark:text-white">
              {formatDate(campaign.deadline, 'en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
            </strong>
          </span>
        </span>
      </div>

      {actions && (
        <div className="border-t border-gray-100 p-3 md:p-4 lg:hidden dark:border-gray-800">
          {actions}
        </div>
      )}
    </Card>
  )
}

function StatBox({
  label,
  amount,
  highlight = false,
  showZero = false,
  compact = false,
}: {
  label: string
  amount: number | null
  highlight?: boolean
  showZero?: boolean
  compact?: boolean
}) {
  const hasValue = amount != null && (amount > 0 || showZero)
  const full = hasValue ? formatCurrency(amount!) : '—'
  const short = hasValue ? formatCompactStat(amount!, 'currency') : '—'

  return (
    <div
      className={cn(
        'min-w-0',
        compact
          ? 'rounded-[14px] bg-gray-50 px-2.5 py-2 md:rounded-none md:border-r md:border-gray-100 md:bg-transparent md:px-4 md:py-3.5 md:last:border-r-0 dark:bg-gray-800/40 dark:md:border-gray-800 dark:md:bg-transparent'
          : 'border-r border-gray-100 px-4 py-4 last:border-r-0 dark:border-gray-800',
      )}
    >
      <p
        className={cn(
          'truncate font-bold leading-tight',
          compact ? 'text-sm md:text-lg' : 'text-xl',
          highlight ? 'text-primary' : 'text-gray-900 dark:text-white',
        )}
        title={full}
      >
        <span className="md:hidden">{short}</span>
        <span className="hidden md:inline">{full}</span>
      </p>
      <p className="mt-0.5 truncate text-[10px] text-gray-500 md:text-xs">{label}</p>
    </div>
  )
}
