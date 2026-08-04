import { useParams, Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { useState } from 'react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import {
  MapPinIcon, CheckBadgeIcon, UserGroupIcon, ClockIcon,
  ShareIcon, FlagIcon, DocumentIcon,
} from '@heroicons/react/24/outline'
import SEOHead from '../components/layout/SEOHead'
import ProgressBar from '../components/ui/ProgressBar'
import Badge from '../components/ui/Badge'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import Textarea from '../components/ui/Textarea'
import Modal from '../components/ui/Modal'
import { getCampaign, addComment, reportCampaign } from '../services/campaignService'
import { getCampaignDonations, getTopDonors } from '../services/donationService'
import { formatCurrency, formatDate, getImageUrl, copyCampaignLink } from '../lib/utils'
import { useAuth } from '../contexts/AuthContext'

export default function CampaignDetailPage() {
  const { slug } = useParams<{ slug: string }>()
  const { t } = useTranslation()
  const { isAuthenticated } = useAuth()
  const queryClient = useQueryClient()
  const [comment, setComment] = useState('')
  const [reportOpen, setReportOpen] = useState(false)
  const [reportReason, setReportReason] = useState('')

  const { data: campaign, isLoading } = useQuery({
    queryKey: ['campaign', slug],
    queryFn: () => getCampaign(slug!),
    enabled: !!slug,
  })

  const { data: donationsData } = useQuery({
    queryKey: ['donations', slug],
    queryFn: () => getCampaignDonations(slug!),
    enabled: !!slug,
  })

  const { data: topDonors } = useQuery({
    queryKey: ['top-donors', slug],
    queryFn: () => getTopDonors(slug!),
    enabled: !!slug,
  })

  const commentMutation = useMutation({
    mutationFn: () => addComment(slug!, comment),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['campaign', slug] })
      setComment('')
      toast.success('Comment added')
    },
  })

  const reportMutation = useMutation({
    mutationFn: () => reportCampaign(slug!, reportReason),
    onSuccess: () => {
      setReportOpen(false)
      setReportReason('')
      toast.success('Report submitted')
    },
  })

  if (isLoading) {
    return <div className="flex justify-center py-20"><div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" /></div>
  }

  if (!campaign) return <div className="text-center py-20">Campaign not found</div>

  const donations = donationsData?.results ?? []

  return (
    <>
      <SEOHead title={campaign.title} description={campaign.description} />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <div className="relative h-64 sm:h-96 rounded-2xl overflow-hidden mb-8">
            <img src={getImageUrl(campaign.cover_image)} alt={campaign.title} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
            <div className="absolute bottom-6 left-6 right-6 text-white">
              <div className="flex gap-2 mb-2 flex-wrap">
                <Badge variant="primary">{campaign.category.name}</Badge>
                {campaign.is_verified && <Badge variant="success"><CheckBadgeIcon className="w-3 h-3" /> {t('campaign.verified')}</Badge>}
                {campaign.is_emergency && <Badge variant="danger">{t('campaign.emergency')}</Badge>}
              </div>
              <h1 className="text-3xl sm:text-4xl font-bold">{campaign.title}</h1>
            </div>
          </div>

          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-8">
              <Card>
                <ProgressBar value={campaign.progress_percentage} showLabel size="lg" />
                <div className="grid grid-cols-3 gap-4 mt-4">
                  <div><div className="text-2xl font-bold text-primary">{formatCurrency(campaign.raised_amount)}</div><div className="text-sm text-gray-500">{t('campaign.raised')}</div></div>
                  <div><div className="text-2xl font-bold">{formatCurrency(campaign.goal_amount)}</div><div className="text-sm text-gray-500">{t('campaign.goal')}</div></div>
                  <div><div className="text-2xl font-bold">{formatCurrency(campaign.remaining_amount)}</div><div className="text-sm text-gray-500">Remaining</div></div>
                </div>
                <div className="flex gap-4 mt-4 text-sm text-gray-500 flex-wrap">
                  <span className="flex items-center gap-1"><UserGroupIcon className="w-4 h-4" />{campaign.donor_count} {t('campaign.donors')}</span>
                  <span className="flex items-center gap-1"><ClockIcon className="w-4 h-4" />{campaign.days_left} {t('campaign.daysLeft')}</span>
                  <span className="flex items-center gap-1"><MapPinIcon className="w-4 h-4" />{campaign.city || campaign.location}</span>
                </div>
              </Card>

              <Card>
                <h2 className="text-xl font-bold mb-4">Story</h2>
                <p className="text-gray-600 dark:text-gray-400 whitespace-pre-line leading-relaxed">{campaign.story || campaign.description}</p>
              </Card>

              {campaign.gallery && campaign.gallery.length > 0 && (
                <Card>
                  <h2 className="text-xl font-bold mb-4">Gallery</h2>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {campaign.gallery.map(img => (
                      <img key={img.id} src={getImageUrl(img.image)} alt={img.caption} className="rounded-xl h-32 object-cover w-full" />
                    ))}
                  </div>
                </Card>
              )}

              {(campaign.national_id || campaign.hospital_letter || (campaign.documents && campaign.documents.length > 0)) && (
                <Card>
                  <h2 className="text-xl font-bold mb-4">Documents</h2>
                  <div className="space-y-2">
                    {campaign.national_id && <a href={getImageUrl(campaign.national_id)} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-primary hover:underline"><DocumentIcon className="w-5 h-5" />National ID</a>}
                    {campaign.hospital_letter && <a href={getImageUrl(campaign.hospital_letter)} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-primary hover:underline"><DocumentIcon className="w-5 h-5" />Hospital Letter</a>}
                    {campaign.documents?.map(doc => (
                      <a key={doc.id} href={getImageUrl(doc.file)} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-primary hover:underline"><DocumentIcon className="w-5 h-5" />{doc.title}</a>
                    ))}
                  </div>
                </Card>
              )}

              {campaign.updates && campaign.updates.length > 0 && (
                <Card>
                  <h2 className="text-xl font-bold mb-4">Updates</h2>
                  <div className="space-y-4">
                    {campaign.updates.map(update => (
                      <div key={update.id} className="border-l-4 border-primary pl-4">
                        <h3 className="font-semibold">{update.title}</h3>
                        <p className="text-sm text-gray-500">{formatDate(update.created_at)}</p>
                        <p className="mt-1 text-gray-600 dark:text-gray-400">{update.content}</p>
                      </div>
                    ))}
                  </div>
                </Card>
              )}

              <Card>
                <h2 className="text-xl font-bold mb-4">Comments</h2>
                {isAuthenticated && (
                  <div className="mb-4 flex gap-2">
                    <Textarea value={comment} onChange={e => setComment(e.target.value)} placeholder="Write a comment..." className="flex-1" />
                    <Button onClick={() => commentMutation.mutate()} isLoading={commentMutation.isPending} className="self-end">Post</Button>
                  </div>
                )}
                <div className="space-y-4">
                  {campaign.comments?.map(c => (
                    <div key={c.id} className="flex gap-3">
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center font-semibold text-primary">{c.user.full_name[0]}</div>
                      <div>
                        <div className="font-semibold text-sm">{c.user.full_name}</div>
                        <p className="text-gray-600 dark:text-gray-400">{c.content}</p>
                        <span className="text-xs text-gray-400">{formatDate(c.created_at)}</span>
                      </div>
                    </div>
                  ))}
                  {!campaign.comments?.length && <p className="text-gray-500 text-sm">No comments yet</p>}
                </div>
              </Card>
            </div>

            <div className="space-y-6">
              <Card className="sticky top-24">
                <Link to={`/campaigns/${slug}/donate`}><Button fullWidth size="lg">{t('campaign.donate')}</Button></Link>
                <div className="flex gap-2 mt-3">
                  <Button variant="outline" className="flex-1" onClick={async () => { await copyCampaignLink(campaign.slug); toast.success('Link copied!') }}><ShareIcon className="w-4 h-4" /> Share</Button>
                  <Button variant="ghost" onClick={() => setReportOpen(true)}><FlagIcon className="w-4 h-4" /> Report</Button>
                </div>
                <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
                  <h3 className="font-semibold mb-3">Campaign Owner</h3>
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center font-bold text-primary">{campaign.owner.full_name[0]}</div>
                    <div>
                      <div className="font-semibold flex items-center gap-1">{campaign.owner.full_name}{campaign.owner.is_verified && <CheckBadgeIcon className="w-4 h-4 text-primary" />}</div>
                      <div className="text-sm text-gray-500">{campaign.owner.city}</div>
                    </div>
                  </div>
                </div>
              </Card>

              <Card>
                <h3 className="font-semibold mb-3">Recent Donations</h3>
                <div className="space-y-3">
                  {donations.slice(0, 5).map(d => (
                    <div key={d.id} className="flex justify-between text-sm">
                      <span>{d.donor_display_name ?? 'Anonymous'}</span>
                      <span className="font-semibold text-primary">{formatCurrency(d.amount)}</span>
                    </div>
                  ))}
                  {!donations.length && <p className="text-gray-500 text-sm">Be the first to donate!</p>}
                </div>
              </Card>

              {topDonors && topDonors.length > 0 && (
                <Card>
                  <h3 className="font-semibold mb-3">Top Donors</h3>
                  <div className="space-y-3">
                    {topDonors.map((d, i) => (
                      <div key={i} className="flex justify-between text-sm">
                        <span>#{i + 1} {d.name}</span>
                        <span className="font-semibold">{formatCurrency(d.total)}</span>
                      </div>
                    ))}
                  </div>
                </Card>
              )}
            </div>
          </div>
        </motion.div>
      </div>

      <Modal isOpen={reportOpen} onClose={() => setReportOpen(false)} title="Report Campaign">
        <Textarea value={reportReason} onChange={e => setReportReason(e.target.value)} placeholder="Reason for reporting..." />
        <Button fullWidth className="mt-4" onClick={() => reportMutation.mutate()} isLoading={reportMutation.isPending} disabled={!reportReason.trim()}>Submit Report</Button>
      </Modal>
    </>
  )
}
