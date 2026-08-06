import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'

import toast from 'react-hot-toast'

import { PlusIcon } from '@heroicons/react/24/outline'

import { Link } from 'react-router-dom'

import Button from '../../components/ui/Button'

import Badge from '../../components/ui/Badge'

import Card from '../../components/ui/Card'

import ProgressBar from '../../components/ui/ProgressBar'

import SEOHead from '@/components/layout/SEOHead'

import { getMyCampaigns, deleteCampaign } from '../../services/campaignService'

import { formatCurrency, getImageUrl } from '../../lib/utils'

import { useOpenCreateCampaignFromHere } from '@/hooks/useOpenCreateCampaignFromHere'

import type { CampaignStatus } from '../../types'



const statusVariant: Record<CampaignStatus, 'success' | 'accent' | 'danger' | 'default'> = {

  approved: 'success',

  pending: 'accent',

  rejected: 'danger',

  closed: 'default',

}



const statusLabel: Record<CampaignStatus, string> = {

  approved: 'Approved',

  pending: 'Waiting for Admin Approval',

  rejected: 'Cancelled',

  closed: 'Closed',

}



export default function MyCampaignsPage() {

  const queryClient = useQueryClient()

  const openCreateModal = useOpenCreateCampaignFromHere()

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



  return (

    <>

      <SEOHead title="My Campaigns" />

      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">

        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">

          <div>

            <h1 className="text-3xl font-bold">My Campaigns</h1>

            <p className="mt-1 text-gray-600 dark:text-gray-400">Manage campaigns you have created on ilacaawi.</p>

          </div>

          <Button onClick={openCreateModal}>

            <PlusIcon className="mr-1.5 h-4 w-4" />

            Create Campaign

          </Button>

        </div>



        {isLoading ? (

          <div className="space-y-4">

            {Array.from({ length: 3 }).map((_, i) => (

              <div key={i} className="h-24 animate-pulse rounded-xl bg-gray-200 dark:bg-gray-700" />

            ))}

          </div>

        ) : (

          <div className="space-y-4">

            {campaigns.map(c => (

              <Card key={c.id} className="flex flex-col gap-4 sm:flex-row">

                <img src={getImageUrl(c.cover_image)} alt="" className="h-24 w-full rounded-xl object-cover sm:w-32" />

                <div className="flex-1">

                  <div className="mb-2 flex items-start justify-between gap-2">

                    <h3 className="font-semibold">{c.title}</h3>

                    <Badge variant={statusVariant[c.status]}>{statusLabel[c.status]}</Badge>

                  </div>

                  <ProgressBar value={c.progress_percentage} />

                  <div className="mt-2 flex justify-between text-sm text-gray-500">
                    <span>{formatCurrency(c.raised_amount)} raised</span>
                    <span>
                      {c.is_in_grace_period
                        ? `Expired · removes in ${c.grace_days_remaining ?? 0}d`
                        : `${c.days_left} days left`}
                    </span>
                  </div>
                  {c.is_in_grace_period && (
                    <p className="mt-1 text-xs font-medium text-red-600 dark:text-red-400">
                      This campaign has expired and will be hidden from public view soon.
                    </p>
                  )}

                </div>

                <div className="flex gap-2 sm:flex-col">

                  <Link to={`/campaigns/${c.slug}`}><Button variant="ghost" size="sm">View</Button></Link>

                  <Button variant="danger" size="sm" onClick={() => { if (window.confirm('Delete this campaign?')) deleteMutation.mutate(c.slug) }} isLoading={deleteMutation.isPending}>Delete</Button>

                </div>

              </Card>

            ))}

            {!campaigns.length && (

              <div className="py-16 text-center text-gray-500">

                <p className="mb-4">You haven&apos;t created any campaigns yet.</p>

                <Button onClick={openCreateModal}>

                  <PlusIcon className="mr-1.5 h-4 w-4" />

                  Create Your First Campaign

                </Button>

              </div>

            )}

            {campaigns.some(c => c.status === 'pending') && (

              <p className="mt-4 text-center text-sm text-amber-700 dark:text-amber-300">

                Campaigns marked &quot;Waiting for Admin Approval&quot; will go live after an admin reviews them.

              </p>

            )}

          </div>

        )}

      </div>

    </>

  )

}


