import type { Campaign } from '@/types'
import CampaignCard from '@/components/campaigns/CampaignCard'
import { CampaignCardSkeleton } from '@/components/ui/Skeleton'

interface CampaignGridProps {
  campaigns: Campaign[]
  isLoading?: boolean
  onFavoriteChange?: () => void
}

export default function CampaignGrid({ campaigns, isLoading, onFavoriteChange }: CampaignGridProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {Array.from({ length: 6 }).map((_, i) => <CampaignCardSkeleton key={i} />)}
      </div>
    )
  }

  if (!campaigns.length) {
    return (
      <div className="text-center py-12 text-gray-500">
        <p className="text-lg">No campaigns found</p>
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
