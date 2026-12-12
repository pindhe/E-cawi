import { useEffect, useMemo, useState, type ComponentType } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import {
  EyeIcon,
  PencilSquareIcon,
  TrashIcon,
  MagnifyingGlassIcon,
  CheckIcon,
  ClockIcon,
  MegaphoneIcon,
  ArrowTopRightOnSquareIcon,
} from '@heroicons/react/24/outline'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Badge from '../../components/ui/Badge'
import Modal from '../../components/ui/Modal'
import Textarea from '../../components/ui/Textarea'
import Select from '../../components/ui/Select'
import ProgressBar from '../../components/ui/ProgressBar'
import Input from '../../components/ui/Input'
import {
  getAdminCampaigns,
  getCampaign,
  deleteCampaign,
  updateCampaignStatus,
} from '../../services/campaignService'
import { formatCurrency, formatDate, getCampaignHeroImage, cn } from '../../lib/utils'
import { getErrorMessage } from '../../lib/api'
import type { Campaign, CampaignStatus } from '../../types'

const statusVariant: Record<CampaignStatus, 'success' | 'accent' | 'danger' | 'default'> = {
  approved: 'success',
  pending: 'accent',
  rejected: 'danger',
  closed: 'default',
}

const statusLabels: Record<CampaignStatus, string> = {
  pending: 'Waiting',
  approved: 'Approved',
  rejected: 'Cancelled',
  closed: 'Closed',
}

const filterTabs: { value: string; label: string }[] = [
  { value: '', label: 'All' },
  { value: 'pending', label: 'Waiting' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Cancelled' },
  { value: 'closed', label: 'Closed' },
]

export default function AdminCampaignsPage() {
  const queryClient = useQueryClient()
  const [searchParams, setSearchParams] = useSearchParams()
  const [statusFilter, setStatusFilter] = useState(searchParams.get('status') ?? '')
  const [search, setSearch] = useState('')
  const [detailsSlug, setDetailsSlug] = useState<string | null>(null)
  const [editSlug, setEditSlug] = useState<string | null>(null)
  const [deleteSlug, setDeleteSlug] = useState<string | null>(null)
  const [editStatus, setEditStatus] = useState<CampaignStatus>('pending')
  const [rejectReason, setRejectReason] = useState('')

  const { data, isLoading } = useQuery({
    queryKey: ['admin-campaigns', statusFilter],
    queryFn: () => getAdminCampaigns(1, statusFilter || undefined),
    refetchInterval: 15000,
  })

  const { data: pendingData } = useQuery({
    queryKey: ['admin-campaigns', 'pending-count'],
    queryFn: () => getAdminCampaigns(1, 'pending'),
    refetchInterval: 15000,
  })

  const pendingCount = pendingData?.count ?? pendingData?.results?.length ?? 0
  const campaigns = data?.results ?? []
  const totalCount = data?.count ?? campaigns.length

  useEffect(() => {
    const status = searchParams.get('status')
    if (status !== null) setStatusFilter(status || '')
  }, [searchParams])

  const filteredCampaigns = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return campaigns
    return campaigns.filter(c =>
      c.title.toLowerCase().includes(q)
      || c.owner.full_name.toLowerCase().includes(q),
    )
  }, [campaigns, search])

  const setFilter = (value: string) => {
    setStatusFilter(value)
    if (value) setSearchParams({ status: value })
    else setSearchParams({})
  }

  const { data: detailsCampaign, isLoading: detailsLoading } = useQuery({
    queryKey: ['campaign', detailsSlug],
    queryFn: () => getCampaign(detailsSlug!),
    enabled: !!detailsSlug,
  })

  const { data: editCampaign, isLoading: editLoading } = useQuery({
    queryKey: ['campaign-edit', editSlug],
    queryFn: () => getCampaign(editSlug!),
    enabled: !!editSlug,
  })

  useEffect(() => {
    if (!editCampaign) return
    setEditStatus(editCampaign.status)
    setRejectReason('')
  }, [editCampaign])

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['admin-campaigns'] })
    queryClient.invalidateQueries({ queryKey: ['admin-stats'] })
  }

  const statusMutation = useMutation({
    mutationFn: ({ slug, status, reason }: { slug: string; status: CampaignStatus; reason?: string }) =>
      updateCampaignStatus(slug, status, reason),
    onSuccess: (_, vars) => {
      invalidate()
      setEditSlug(null)
      setRejectReason('')
      toast.success(vars.status === 'approved' ? 'Campaign approved' : 'Campaign status updated')
    },
    onError: err => toast.error(getErrorMessage(err) || 'Failed to update status'),
  })

  const deleteMutation = useMutation({
    mutationFn: deleteCampaign,
    onSuccess: () => {
      invalidate()
      setDeleteSlug(null)
      toast.success('Campaign deleted')
    },
    onError: () => toast.error('Failed to delete campaign'),
  })

  const handleStatusSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!editSlug) return
    statusMutation.mutate({
      slug: editSlug,
      status: editStatus,
      reason: editStatus === 'rejected' ? rejectReason || undefined : undefined,
    })
  }

  return (
    <div className="space-y-6">
      {/* Stats strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatChip label="Total shown" value={String(totalCount)} icon={MegaphoneIcon} />
        <StatChip
          label="Waiting review"
          value={String(pendingCount)}
          icon={ClockIcon}
          highlight={pendingCount > 0}
          onClick={() => setFilter('pending')}
        />
        <StatChip
          label="Approved"
          value={String(campaigns.filter(c => c.status === 'approved').length)}
          onClick={() => setFilter('approved')}
        />
        <StatChip
          label="Cancelled"
          value={String(campaigns.filter(c => c.status === 'rejected').length)}
          onClick={() => setFilter('rejected')}
        />
      </div>

      {pendingCount > 0 && statusFilter !== 'pending' && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-800/50 dark:bg-amber-950/30 dark:text-amber-100">
          <ClockIcon className="mt-0.5 h-5 w-5 shrink-0" />
          <p>
            <strong>{pendingCount}</strong> campaign{pendingCount === 1 ? '' : 's'} waiting for approval.{' '}
            <button type="button" className="font-semibold text-primary underline" onClick={() => setFilter('pending')}>
              Review now
            </button>
          </p>
        </div>
      )}

      {/* Toolbar */}
      <Card padding="sm" className="!p-4">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="no-scrollbar flex flex-nowrap items-center gap-2 overflow-x-auto pb-1 lg:flex-wrap lg:pb-0">
            {filterTabs.map(tab => (
              <button
                key={tab.value}
                type="button"
                onClick={() => setFilter(tab.value)}
                className={cn(
                  'min-h-10 shrink-0 whitespace-nowrap rounded-xl px-3.5 py-2 text-sm font-medium transition',
                  statusFilter === tab.value
                    ? 'bg-primary text-white shadow-md shadow-primary/25'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700',
                )}
              >
                {tab.label}
                {tab.value === 'pending' && pendingCount > 0 && (
                  <span className="ml-1.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-orange-500 px-1 text-xs font-bold text-white">
                    {pendingCount}
                  </span>
                )}
              </button>
            ))}
          </div>
          <div className="relative w-full lg:max-w-xs">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <Input
              placeholder="Search campaigns..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
        </div>
      </Card>

      {/* List */}
      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl bg-gray-200 dark:bg-gray-700" />
          ))}
        </div>
      ) : filteredCampaigns.length === 0 ? (
        <Card className="py-16 text-center">
          <MegaphoneIcon className="mx-auto h-12 w-12 text-gray-300 dark:text-gray-600" />
          <h3 className="mt-4 font-semibold text-gray-900 dark:text-white">No campaigns found</h3>
          <p className="mt-1 text-sm text-gray-500">
            {search ? 'Try a different search term.' : 'No campaigns match this filter.'}
          </p>
          <Link to="/admin/campaigns/create" className="mt-6 inline-block">
            <Button size="sm">Create Campaign</Button>
          </Link>
        </Card>
      ) : (
        <div className="space-y-3">
          {filteredCampaigns.map(c => (
            <Card key={c.id} padding="sm" className="!p-0 overflow-hidden">
              <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
                <img
                  src={getCampaignHeroImage(c)}
                  alt=""
                  className="h-20 w-full rounded-xl object-cover sm:h-20 sm:w-20 shrink-0"
                />

                <div className="min-w-0 flex-1 space-y-2">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="truncate font-semibold text-gray-900 dark:text-white">{c.title}</h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        {c.owner.full_name} · {formatDate(c.created_at, 'en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </p>
                    </div>
                    <Badge variant={statusVariant[c.status]}>{statusLabels[c.status]}</Badge>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 text-sm">
                    <span className="font-semibold text-primary">{formatCurrency(c.raised_amount)}</span>
                    <span className="text-gray-400">of {formatCurrency(c.goal_amount)}</span>
                    <span className="text-gray-500">{c.donor_count} donors</span>
                    <span className="text-gray-500">{c.days_left} days left</span>
                  </div>

                  <ProgressBar value={c.progress_percentage} size="sm" />
                </div>

                <div className="flex flex-wrap items-center gap-2 sm:flex-col sm:items-stretch lg:flex-row lg:items-center">
                  {c.status === 'pending' && (
                    <Button
                      size="sm"
                      onClick={() => statusMutation.mutate({ slug: c.slug, status: 'approved' })}
                      isLoading={statusMutation.isPending}
                      className="sm:min-w-[100px]"
                    >
                      <CheckIcon className="mr-1 h-4 w-4" />
                      Approve
                    </Button>
                  )}
                  <Button size="sm" variant="outline" onClick={() => setDetailsSlug(c.slug)}>
                    <EyeIcon className="mr-1 h-4 w-4" />
                    Details
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => setEditSlug(c.slug)}>
                    <PencilSquareIcon className="mr-1 h-4 w-4" />
                    Edit
                  </Button>
                  <Link
                    to={`/campaigns/${c.slug}`}
                    target="_blank"
                    className="inline-flex items-center justify-center gap-1 rounded-xl px-3 py-2 text-sm font-medium text-gray-500 transition hover:bg-gray-100 hover:text-primary dark:hover:bg-gray-800"
                  >
                    <ArrowTopRightOnSquareIcon className="h-4 w-4" />
                    View
                  </Link>
                  <Button size="sm" variant="danger" onClick={() => setDeleteSlug(c.slug)}>
                    <TrashIcon className="mr-1 h-4 w-4" />
                    Delete
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Modals */}
      <Modal isOpen={!!detailsSlug} onClose={() => setDetailsSlug(null)} title="Campaign Details" size="lg">
        {detailsLoading ? (
          <div className="animate-pulse space-y-3">
            <div className="h-4 w-3/4 rounded bg-gray-200 dark:bg-gray-700" />
            <div className="h-4 w-1/2 rounded bg-gray-200 dark:bg-gray-700" />
          </div>
        ) : detailsCampaign ? (
          <CampaignDetailsContent campaign={detailsCampaign} />
        ) : (
          <p className="text-gray-500">Could not load campaign details.</p>
        )}
      </Modal>

      <Modal isOpen={!!editSlug} onClose={() => setEditSlug(null)} title="Update Campaign Status" size="md">
        {editLoading ? (
          <div className="h-24 animate-pulse rounded-xl bg-gray-200 dark:bg-gray-700" />
        ) : editCampaign ? (
          <form onSubmit={handleStatusSubmit} className="space-y-4">
            <div className="rounded-xl border border-gray-200 bg-gray-50 p-4 dark:border-gray-700 dark:bg-gray-800/50">
              <p className="font-semibold text-gray-900 dark:text-white">{editCampaign.title}</p>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                {editCampaign.owner.full_name} · Current:{' '}
                <span className="font-medium">{statusLabels[editCampaign.status]}</span>
              </p>
              <p className="mt-2 text-xs text-gray-400">
                Only admin status can be changed here — not campaign content.
              </p>
            </div>
            <Select
              label="Status"
              options={[
                { value: 'pending', label: 'Waiting' },
                { value: 'approved', label: 'Approved' },
                { value: 'rejected', label: 'Cancelled' },
                { value: 'closed', label: 'Closed' },
              ]}
              value={editStatus}
              onChange={e => setEditStatus(e.target.value as CampaignStatus)}
            />
            {editStatus === 'rejected' && (
              <Textarea
                label="Cancellation reason (optional)"
                value={rejectReason}
                onChange={e => setRejectReason(e.target.value)}
                placeholder="Reason for cancelling this campaign"
              />
            )}
            <div className="flex gap-3 pt-2">
              <Button type="button" variant="ghost" onClick={() => setEditSlug(null)} fullWidth>
                Close
              </Button>
              <Button type="submit" fullWidth isLoading={statusMutation.isPending}>
                Save status
              </Button>
            </div>
          </form>
        ) : (
          <p className="text-gray-500">Could not load campaign.</p>
        )}
      </Modal>

      <Modal isOpen={!!deleteSlug} onClose={() => setDeleteSlug(null)} title="Delete Campaign" size="sm">
        <p className="mb-4 text-sm text-gray-600 dark:text-gray-300">
          This action cannot be undone. The campaign and all related data will be permanently removed.
        </p>
        <div className="flex gap-3">
          <Button variant="ghost" fullWidth onClick={() => setDeleteSlug(null)}>
            Cancel
          </Button>
          <Button
            variant="danger"
            fullWidth
            onClick={() => deleteSlug && deleteMutation.mutate(deleteSlug)}
            isLoading={deleteMutation.isPending}
          >
            Delete
          </Button>
        </div>
      </Modal>
    </div>
  )
}

function StatChip({
  label,
  value,
  icon: Icon,
  highlight,
  onClick,
}: {
  label: string
  value: string
  icon?: ComponentType<{ className?: string }>
  highlight?: boolean
  onClick?: () => void
}) {
  const Tag = onClick ? 'button' : 'div'
  return (
    <Tag
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={cn(
        'rounded-2xl border p-4 text-left transition',
        highlight
          ? 'border-amber-200 bg-amber-50 dark:border-amber-800/50 dark:bg-amber-950/20'
          : 'border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900',
        onClick && 'hover:border-primary/30 hover:shadow-sm',
      )}
    >
      <div className="flex items-center gap-2">
        {Icon && <Icon className={cn('h-4 w-4', highlight ? 'text-amber-600' : 'text-primary')} />}
        <p className="text-xs font-medium uppercase tracking-wide text-gray-500">{label}</p>
      </div>
      <p className={cn('mt-1 text-2xl font-bold', highlight ? 'text-amber-700 dark:text-amber-300' : 'text-gray-900 dark:text-white')}>
        {value}
      </p>
    </Tag>
  )
}

function CampaignDetailsContent({ campaign }: { campaign: Campaign }) {
  return (
    <div className="max-h-[70vh] space-y-5 overflow-y-auto pr-1">
      <img
        src={getCampaignHeroImage(campaign)}
        alt={campaign.title}
        className="h-48 w-full rounded-xl object-cover"
      />
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant={statusVariant[campaign.status]}>{statusLabels[campaign.status]}</Badge>
        {campaign.is_verified && <Badge variant="success">Verified</Badge>}
        {campaign.is_emergency && <Badge variant="danger">Emergency</Badge>}
        {campaign.is_featured && <Badge variant="accent">Featured</Badge>}
      </div>
      <div>
        <h4 className="text-xl font-semibold">{campaign.title}</h4>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          {campaign.location}
          {campaign.city ? `, ${campaign.city}` : ''}
        </p>
      </div>
      <ProgressBar value={campaign.progress_percentage} showLabel />
      <dl className="grid grid-cols-2 gap-4 text-sm sm:grid-cols-3">
        <DetailItem label="Owner" value={campaign.owner.full_name} />
        <DetailItem label="Goal" value={formatCurrency(campaign.goal_amount)} />
        <DetailItem label="Raised" value={formatCurrency(campaign.raised_amount)} />
        <DetailItem label="Donors" value={String(campaign.donor_count)} />
        <DetailItem label="Deadline" value={formatDate(campaign.deadline)} />
        <DetailItem label="Days left" value={String(campaign.days_left)} />
        {campaign.view_count != null && <DetailItem label="Views" value={String(campaign.view_count)} />}
        <DetailItem label="Created" value={formatDate(campaign.created_at)} />
      </dl>
      <div>
        <p className="mb-1 text-xs font-medium uppercase tracking-wide text-gray-500">Description</p>
        <p className="whitespace-pre-wrap text-sm text-gray-700 dark:text-gray-300">{campaign.description}</p>
      </div>
      {campaign.story && (
        <div>
          <p className="mb-1 text-xs font-medium uppercase tracking-wide text-gray-500">Story</p>
          <p className="whitespace-pre-wrap text-sm text-gray-700 dark:text-gray-300">{campaign.story}</p>
        </div>
      )}
      {(campaign.phone_number || campaign.zaad_number || campaign.edahab_number) && (
        <div>
          <p className="mb-2 text-xs font-medium uppercase tracking-wide text-gray-500">Contact & payments</p>
          <dl className="grid grid-cols-1 gap-2 text-sm sm:grid-cols-2">
            {campaign.phone_number && <DetailItem label="Phone" value={campaign.phone_number} />}
            {campaign.zaad_number && <DetailItem label="ZAAD" value={campaign.zaad_number} />}
            {campaign.edahab_number && <DetailItem label="eDahab" value={campaign.edahab_number} />}
            {campaign.bank_account && <DetailItem label="Bank" value={campaign.bank_account} />}
          </dl>
        </div>
      )}
      <Link to={`/campaigns/${campaign.slug}`} target="_blank">
        <Button variant="outline" fullWidth>
          <ArrowTopRightOnSquareIcon className="mr-1.5 h-4 w-4" />
          View live campaign
        </Button>
      </Link>
    </div>
  )
}

function DetailItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs text-gray-500 dark:text-gray-400">{label}</dt>
      <dd className="font-medium text-gray-900 dark:text-gray-100">{value}</dd>
    </div>
  )
}