import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Badge from '../../components/ui/Badge'
import Modal from '../../components/ui/Modal'
import Textarea from '../../components/ui/Textarea'
import Select from '../../components/ui/Select'
import { getAdminCampaigns, approveCampaign, rejectCampaign } from '../../services/campaignService'
import { formatCurrency, getImageUrl } from '../../lib/utils'
import type { CampaignStatus } from '../../types'

const statusVariant: Record<CampaignStatus, 'success' | 'accent' | 'danger' | 'default'> = {
  approved: 'success',
  pending: 'accent',
  rejected: 'danger',
  closed: 'default',
}

export default function AdminCampaignsPage() {
  const queryClient = useQueryClient()
  const [statusFilter, setStatusFilter] = useState('')
  const [rejectSlug, setRejectSlug] = useState<string | null>(null)
  const [rejectReason, setRejectReason] = useState('')

  const { data, isLoading } = useQuery({
    queryKey: ['admin-campaigns', statusFilter],
    queryFn: () => getAdminCampaigns(1, statusFilter || undefined),
  })

  const approveMutation = useMutation({
    mutationFn: approveCampaign,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-campaigns'] })
      toast.success('Campaign approved')
    },
  })

  const rejectMutation = useMutation({
    mutationFn: ({ slug, reason }: { slug: string; reason?: string }) => rejectCampaign(slug, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-campaigns'] })
      setRejectSlug(null)
      setRejectReason('')
      toast.success('Campaign rejected')
    },
  })

  if (isLoading) return <div className="animate-pulse h-40 bg-gray-200 dark:bg-gray-700 rounded-xl" />

  return (
    <div>
      <div className="flex items-center justify-between mb-6 gap-4 flex-wrap">
        <h1 className="text-2xl font-bold">Manage Campaigns</h1>
        <Select
          options={[
            { value: '', label: 'All statuses' },
            { value: 'pending', label: 'Pending' },
            { value: 'approved', label: 'Approved' },
            { value: 'rejected', label: 'Rejected' },
            { value: 'closed', label: 'Closed' },
          ]}
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value)}
        />
      </div>
      <div className="space-y-4">
        {data?.results?.map(c => (
          <Card key={c.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex gap-4 items-center">
              <img src={getImageUrl(c.cover_image)} alt="" className="w-16 h-16 rounded-xl object-cover hidden sm:block" />
              <div>
                <h3 className="font-semibold">{c.title}</h3>
                <p className="text-sm text-gray-500">{c.owner.full_name} · {formatCurrency(c.goal_amount)} goal</p>
                <Badge variant={statusVariant[c.status]}>{c.status}</Badge>
              </div>
            </div>
            {c.status === 'pending' && (
              <div className="flex gap-2">
                <Button size="sm" onClick={() => approveMutation.mutate(c.slug)} isLoading={approveMutation.isPending}>Approve</Button>
                <Button size="sm" variant="danger" onClick={() => setRejectSlug(c.slug)}>Reject</Button>
              </div>
            )}
          </Card>
        ))}
        {!data?.results?.length && <p className="text-gray-500 text-center py-8">No campaigns found</p>}
      </div>
      <Modal isOpen={!!rejectSlug} onClose={() => setRejectSlug(null)} title="Reject Campaign">
        <Textarea value={rejectReason} onChange={e => setRejectReason(e.target.value)} placeholder="Reason for rejection (optional)" />
        <Button
          fullWidth
          className="mt-4"
          variant="danger"
          onClick={() => rejectSlug && rejectMutation.mutate({ slug: rejectSlug, reason: rejectReason || undefined })}
          isLoading={rejectMutation.isPending}
        >
          Confirm Reject
        </Button>
      </Modal>
    </div>
  )
}
