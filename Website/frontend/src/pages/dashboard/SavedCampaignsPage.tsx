import { useQuery, useQueryClient } from '@tanstack/react-query'
import CampaignGrid from '../../components/campaigns/CampaignGrid'
import { getFavorites } from '../../services/campaignService'

export default function SavedCampaignsPage() {
  const queryClient = useQueryClient()
  const { data, isLoading } = useQuery({ queryKey: ['favorites'], queryFn: () => getFavorites() })

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Saved Campaigns</h1>
      <CampaignGrid
        campaigns={data?.results ?? []}
        isLoading={isLoading}
        onFavoriteChange={() => queryClient.invalidateQueries({ queryKey: ['favorites'] })}
      />
    </div>
  )
}
