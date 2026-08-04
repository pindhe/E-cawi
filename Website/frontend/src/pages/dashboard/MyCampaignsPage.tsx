import { Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import Button from '../../components/ui/Button'
import Badge from '../../components/ui/Badge'
import Card from '../../components/ui/Card'
import ProgressBar from '../../components/ui/ProgressBar'
import { getMyCampaigns, deleteCampaign } from '../../services/campaignService'
import { formatCurrency, getImageUrl } from '../../lib/utils'
import type { CampaignStatus } from '../../types'

const statusVariant: Record<CampaignStatus, 'success' | 'accent' | 'danger' | 'default'> = {
  approved: 'success',
  pending: 'accent',
  rejected: 'danger',
  closed: 'default',
}

const statusLabel: Record<CampaignStatus, string> = {
  approved: 'Approved',
  pending: 'Pending Review',
  rejected: 'Rejected',
  closed: 'Closed',
}

export default function MyCampaignsPage() {
  const queryClient = useQueryClient()
  const { data, isLoading } = useQuery({
    queryKey: ['my-campaigns'],
    queryFn: () => getMyCampaigns(),
  })

  const deleteMutation = useMutation({
    mutationFn: deleteCampaign,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-campaigns'] })
      toast.success('Campaign deleted')
    },
    onError: () => toast.error('Failed to delete campaign'),
  })

  const campaigns = data?.results ?? []

  if (isLoading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="h-24 animate-pulse bg-gray-200 dark:bg-gray-700 rounded-xl" />
        ))}
      </div>
    )
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">My Campaigns</h1>
        <Link to="/campaigns/create"><Button>Create Campaign</Button></Link>
      </div>
      <div className="space-y-4">
        {campaigns.map(c => (
          <Card key={c.id} className="flex flex-col sm:flex-row gap-4">
            <img src={getImageUrl(c.cover_image)} alt="" className="w-full sm:w-32 h-24 object-cover rounded-xl" />
            <div className="flex-1">
              <div className="flex items-start justify-between gap-2 mb-2">
                <h3 className="font-semibold">{c.title}</h3>
                <Badge variant={statusVariant[c.status]}>{statusLabel[c.status]}</Badge>
              </div>
              <ProgressBar value={c.progress_percentage} />
              <div className="flex justify-between text-sm text-gray-500 mt-2">
                <span>{formatCurrency(c.raised_amount)} raised</span>
                <span>{c.days_left} days left</span>
              </div>
            </div>
            <div className="flex sm:flex-col gap-2">
              <Link to={`/campaigns/${c.slug}`}><Button variant="ghost" size="sm">View</Button></Link>
              <Button variant="danger" size="sm" onClick={() => { if (window.confirm('Delete this campaign?')) deleteMutation.mutate(c.slug) }} isLoading={deleteMutation.isPending}>Delete</Button>
            </div>
          </Card>
        ))}
        {!campaigns.length && (
          <div className="text-center py-12 text-gray-500">
            <p className="mb-4">You haven&apos;t created any campaigns yet.</p>
            <Link to="/campaigns/create"><Button>Create Your First Campaign</Button></Link>
          </div>
        )}
      </div>
    </div>
  )
}
