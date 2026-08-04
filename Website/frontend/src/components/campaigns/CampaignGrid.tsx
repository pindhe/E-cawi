import type { ReactNode } from 'react'
import type { Campaign } from '@/types'
import CampaignCard from '@/components/campaigns/CampaignCard'
import { CampaignCardSkeleton } from '@/components/ui/Skeleton'

interface CampaignGridProps {
  campaigns: Campaign[]
  isLoading?: boolean
  onFavoriteChange?: () => void
  emptyTitle?: string
  emptyDescription?: string
  emptyAction?: ReactNode
}

export default function CampaignGrid({
  campaigns,
  isLoading,
  onFavoriteChange,
  emptyTitle = 'No campaigns found',
  emptyDescription = 'Try adjusting your filters or search terms.',
  emptyAction,
}: CampaignGridProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {Array.from({ length: 6 }).map((_, i) => <CampaignCardSkeleton key={i} />)}
      </div>
    )
  }

  if (!campaigns.length) {
    return (
      <div className="rounded-2xl border border-dashed border-gray-200 bg-gray-50/50 py-16 text-center dark:border-gray-700 dark:bg-gray-900/30">
        <p className="text-lg font-semibold text-gray-700 dark:text-gray-300">{emptyTitle}</p>
        <p className="mt-2 text-sm text-gray-500">{emptyDescription}</p>
        {emptyAction && <div className="mt-6">{emptyAction}</div>}
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {campaigns.map((campaign, i) => (
        <CampaignCard key={campaign.id} campaign={campaign} index={i} onFavoriteChange={onFavoriteChange} />
      ))}
    </div>
  )
}
