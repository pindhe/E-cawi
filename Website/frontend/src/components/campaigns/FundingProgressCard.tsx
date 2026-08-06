import { UserGroupIcon, ClockIcon, CalendarDaysIcon } from '@heroicons/react/24/outline'
import { useTranslation } from 'react-i18next'
import Card from '@/components/ui/Card'
import ProgressBar from '@/components/ui/ProgressBar'
import { formatCurrency, formatDate, cn } from '@/lib/utils'
import type { Campaign } from '@/types'

interface FundingProgressCardProps {
  campaign: Campaign
  className?: string
}

export default function FundingProgressCard({ campaign, className }: FundingProgressCardProps) {
  const { t } = useTranslation()
  const avgDonation = campaign.donor_count > 0
    ? campaign.raised_amount / campaign.donor_count
    : 0

  return (
    <Card className={cn('overflow-hidden p-0', className)}>
      <div className="p-5 sm:p-6">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-sm font-medium text-gray-500">Funding Progress</span>
          <span className="text-lg font-bold text-primary">{campaign.progress_percentage}%</span>
        </div>
        <ProgressBar value={campaign.progress_percentage} size="lg" />
      </div>
      <div className="grid grid-cols-2 border-t border-gray-100 dark:border-gray-800 sm:grid-cols-4">
        <StatBox label={t('campaign.raised')} value={formatCurrency(campaign.raised_amount)} highlight />
        <StatBox label={t('campaign.goal')} value={formatCurrency(campaign.goal_amount)} />
        <StatBox label="Remaining" value={formatCurrency(campaign.remaining_amount)} />
        <StatBox
          label="Avg. donation"
          value={avgDonation > 0 ? formatCurrency(avgDonation) : '—'}
        />
      </div>
      <div className="flex flex-wrap gap-4 border-t border-gray-100 bg-gray-50 px-5 py-4 text-sm text-gray-600 dark:border-gray-800 dark:bg-gray-800/40 dark:text-gray-400 sm:px-6">
        <span className="flex items-center gap-1.5">
          <UserGroupIcon className="h-4 w-4 text-primary" />
          <strong className="text-gray-900 dark:text-white">{campaign.donor_count}</strong>
          {' '}
          {t('campaign.donors')}
        </span>
        <span className="flex items-center gap-1.5">
          <ClockIcon className="h-4 w-4 text-primary" />
          <strong className="text-gray-900 dark:text-white">{campaign.days_left}</strong>
          {' '}
          {t('campaign.daysLeft')}
        </span>
        <span className="flex items-center gap-1.5">
          <CalendarDaysIcon className="h-4 w-4 text-primary" />
          Ends {formatDate(campaign.deadline, 'en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
        </span>
      </div>
    </Card>
  )
}

function StatBox({
  label,
  value,
  highlight = false,
}: {
  label: string
  value: string
  highlight?: boolean
}) {
  return (
    <div className="border-b border-gray-100 px-4 py-4 last:border-b-0 sm:border-b-0 sm:border-r sm:last:border-r-0 dark:border-gray-800">
      <p className={cn('text-lg font-bold sm:text-xl', highlight ? 'text-primary' : 'text-gray-900 dark:text-white')}>
        {value}
      </p>
      <p className="mt-0.5 text-xs text-gray-500">{label}</p>
    </div>
  )
}
