import { useParams, Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { useState, type ComponentType } from 'react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import {
  MapPinIcon,
  CheckBadgeIcon,
  UserGroupIcon,
  ClockIcon,
  DocumentIcon,
  HeartIcon,
  CalendarDaysIcon,
  EyeIcon,
  TagIcon,
  ShieldCheckIcon,
  ChevronRightIcon,
} from '@heroicons/react/24/outline'
import SEOHead from '../components/layout/SEOHead'
import ProgressBar from '../components/ui/ProgressBar'
import Badge from '../components/ui/Badge'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import Textarea from '../components/ui/Textarea'
import Modal from '../components/ui/Modal'
import CampaignDonateCard from '../components/campaigns/CampaignDonateCard'
import { getCampaign, addComment, reportCampaign } from '../services/campaignService'
import { getCampaignDonations, getTopDonors } from '../services/donationService'
import { formatCurrency, formatDate, formatRelativeTime, getImageUrl, getCampaignHeroImage, cn } from '../lib/utils'
import { useAuth } from '../contexts/AuthContext'
import type { Donation, UserPublic } from '../types'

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
    return (
      <div className="flex justify-center py-20">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    )
  }

  if (!campaign) return <div className="text-center py-20">Campaign not found</div>

  const donations = donationsData?.results ?? []
  const avgDonation = campaign.donor_count > 0 ? campaign.raised_amount / campaign.donor_count : 0
  const heroImage = getCampaignHeroImage(campaign)
  const canDonate = campaign.status === 'approved' && campaign.days_left > 0
  const storyText = campaign.story || campaign.description

  return (
    <>
      <SEOHead title={campaign.title} description={campaign.description} />
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:pb-8 pb-28">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
          {/* Breadcrumb */}
          <nav className="flex items-center gap-1.5 text-sm text-gray-500">
            <Link to="/" className="hover:text-primary transition-colors">Home</Link>
            <ChevronRightIcon className="h-4 w-4" />
            <Link to="/search" className="hover:text-primary transition-colors">Campaigns</Link>
            <ChevronRightIcon className="h-4 w-4" />
            <span className="max-w-[200px] truncate font-medium text-gray-900 dark:text-white sm:max-w-none">
              {campaign.title}
            </span>
          </nav>

          {campaign.status === 'pending' && (
            <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-800/50 dark:bg-amber-950/30 dark:text-amber-100">
              <ClockIcon className="mt-0.5 h-5 w-5 shrink-0" />
              <p>This campaign is awaiting admin approval. Donations will open once it is verified and published.</p>
            </div>
          )}

          {/* Hero */}
          <div className="relative h-56 overflow-hidden rounded-2xl shadow-xl sm:h-72 lg:h-80">
            <img
              src={heroImage}
              alt={campaign.title}
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-black/20" />
            <div className="absolute bottom-0 left-0 right-0 p-5 text-white sm:p-7">
              <div className="mb-3 flex flex-wrap gap-2">
                <Badge variant="primary">{campaign.category.name}</Badge>
                {campaign.is_verified && (
                  <Badge variant="success">
                    <CheckBadgeIcon className="h-3 w-3" /> {t('campaign.verified')}
                  </Badge>
                )}
                {campaign.is_emergency && <Badge variant="danger">{t('campaign.emergency')}</Badge>}
                {campaign.is_featured && <Badge variant="accent">Featured</Badge>}
                {campaign.status === 'pending' && <Badge variant="accent">Pending Review</Badge>}
              </div>
              <h1 className="text-2xl font-bold leading-tight sm:text-3xl lg:text-4xl">
                {campaign.title}
              </h1>
              <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-white/85">
                <span className="flex items-center gap-1.5">
                  <MapPinIcon className="h-4 w-4" />
                  {campaign.city ? `${campaign.city}, ${campaign.location}` : campaign.location}
                </span>
                <span className="flex items-center gap-1.5">
                  <UserGroupIcon className="h-4 w-4" />
                  {campaign.donor_count} {t('campaign.donors')}
                </span>
                <span className="flex items-center gap-1.5">
                  <ClockIcon className="h-4 w-4" />
                  {campaign.days_left} {t('campaign.daysLeft')}
                </span>
              </div>
            </div>
          </div>

          {/* Mobile donate card — visible without scrolling */}
          <div className="lg:hidden">
            <CampaignDonateCard
              campaign={campaign}
              slug={slug!}
              onReport={() => setReportOpen(true)}
              compact
            />
          </div>

          <div className="grid items-start gap-6 lg:grid-cols-3 lg:gap-8">
            {/* Main column */}
            <div className="lg:col-span-2 space-y-6">
              {/* Funding stats */}
              <Card className="overflow-hidden p-0">
                <div className="p-5 sm:p-6">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-500">Funding Progress</span>
                    <span className="text-lg font-bold text-primary">{campaign.progress_percentage}%</span>
                  </div>
                  <ProgressBar value={campaign.progress_percentage} size="lg" />
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 border-t border-gray-100 dark:border-gray-800">
                  <StatBox label={t('campaign.raised')} value={formatCurrency(campaign.raised_amount)} highlight />
                  <StatBox label={t('campaign.goal')} value={formatCurrency(campaign.goal_amount)} />
                  <StatBox label="Remaining" value={formatCurrency(campaign.remaining_amount)} />
                  <StatBox
                    label="Avg. donation"
                    value={avgDonation > 0 ? formatCurrency(avgDonation) : '—'}
                  />
                </div>
                <div className="flex flex-wrap gap-4 px-5 sm:px-6 py-4 bg-gray-50 dark:bg-gray-800/40 text-sm text-gray-600 dark:text-gray-400 border-t border-gray-100 dark:border-gray-800">
                  <span className="flex items-center gap-1.5">
                    <UserGroupIcon className="h-4 w-4 text-primary" />
                    <strong className="text-gray-900 dark:text-white">{campaign.donor_count}</strong> {t('campaign.donors')}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <ClockIcon className="h-4 w-4 text-primary" />
                    <strong className="text-gray-900 dark:text-white">{campaign.days_left}</strong> {t('campaign.daysLeft')}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <CalendarDaysIcon className="h-4 w-4 text-primary" />
                    Ends {formatDate(campaign.deadline, 'en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </span>
                </div>
              </Card>

              {/* Story */}
              <Card>
                <SectionTitle icon={DocumentIcon} title="Campaign Story" />
                {campaign.description && campaign.description !== campaign.story && (
                  <div className="mb-5 rounded-xl border border-primary/20 bg-primary/5 px-4 py-3">
                    <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-primary">Summary</p>
                    <p className="leading-relaxed text-gray-700 dark:text-gray-300 break-words">
                      {campaign.description}
                    </p>
                  </div>
                )}
                {storyText ? (
                  <p className="whitespace-pre-wrap break-words leading-relaxed text-gray-700 dark:text-gray-300">
                    {storyText}
                  </p>
                ) : (
                  <p className="rounded-xl bg-gray-50 px-4 py-6 text-center text-sm text-gray-500 dark:bg-gray-800/40">
                    The organizer has not added a detailed story yet.
                  </p>
                )}
              </Card>

              {campaign.gallery && campaign.gallery.length > 0 && (
                <Card>
                  <SectionTitle title="Photo Gallery" subtitle={`${campaign.gallery.length} photos`} />
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {campaign.gallery.map(img => (
                      <figure key={img.id} className="group relative overflow-hidden rounded-xl">
                        <img
                          src={getImageUrl(img.image)}
                          alt={img.caption || 'Campaign photo'}
                          className="h-36 w-full object-cover transition-transform group-hover:scale-105"
                        />
                        {img.caption && (
                          <figcaption className="absolute bottom-0 left-0 right-0 bg-black/60 px-2 py-1 text-xs text-white truncate">
                            {img.caption}
                          </figcaption>
                        )}
                      </figure>
                    ))}
                  </div>
                </Card>
              )}

              {(campaign.national_id || campaign.hospital_letter || (campaign.documents && campaign.documents.length > 0)) && (
                <Card>
                  <SectionTitle icon={ShieldCheckIcon} title="Verification Documents" subtitle="Reviewed by ilacaawi team" />
                  <div className="space-y-2">
                    {campaign.national_id && (
                      <DocLink href={getImageUrl(campaign.national_id)} label="National ID" />
                    )}
                    {campaign.hospital_letter && (
                      <DocLink href={getImageUrl(campaign.hospital_letter)} label="Hospital Letter" />
                    )}
                    {campaign.documents?.map(doc => (
                      <DocLink key={doc.id} href={getImageUrl(doc.file)} label={doc.title} />
                    ))}
                  </div>
                </Card>
              )}

              {campaign.updates && campaign.updates.length > 0 && (
                <Card>
                  <SectionTitle title="Campaign Updates" subtitle={`${campaign.updates.length} updates`} />
                  <div className="space-y-5">
                    {campaign.updates.map(update => (
                      <div key={update.id} className="relative border-l-2 border-primary pl-4">
                        <h3 className="font-semibold text-gray-900 dark:text-white">{update.title}</h3>
                        <p className="text-xs text-gray-400 mt-0.5">{formatDate(update.created_at)}</p>
                        <p className="mt-2 text-gray-600 dark:text-gray-400 leading-relaxed">{update.content}</p>
                      </div>
                    ))}
                  </div>
                </Card>
              )}

              <Card>
                <SectionTitle title="Comments" subtitle={`${campaign.comments?.length ?? 0} comments`} />
                {isAuthenticated ? (
                  <div className="mb-5 flex gap-2">
                    <Textarea
                      value={comment}
                      onChange={e => setComment(e.target.value)}
                      placeholder="Share your support or ask a question..."
                      className="flex-1"
                    />
                    <Button
                      onClick={() => commentMutation.mutate()}
                      isLoading={commentMutation.isPending}
                      disabled={!comment.trim()}
                      className="self-end"
                    >
                      Post
                    </Button>
                  </div>
                ) : (
                  <p className="mb-5 text-sm text-gray-500">
                    <Link to="/login" className="text-primary font-medium hover:underline">Sign in</Link> to leave a comment.
                  </p>
                )}
                <div className="space-y-4">
                  {campaign.comments?.map(c => (
                    <div key={c.id} className="flex gap-3 rounded-xl bg-gray-50 dark:bg-gray-800/40 p-3">
                      <Avatar name={c.user.full_name} src={c.user.avatar} size="md" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-sm">{c.user.full_name}</span>
                          <span className="text-xs text-gray-400">{formatRelativeTime(c.created_at)}</span>
                        </div>
                        <p className="text-gray-600 dark:text-gray-400 mt-1">{c.content}</p>
                      </div>
                    </div>
                  ))}
                  {!campaign.comments?.length && (
                    <p className="text-center text-sm text-gray-500 py-4">No comments yet. Be the first to comment!</p>
                  )}
                </div>
              </Card>
            </div>

            {/* Sidebar — desktop only for donate card */}
            <div className="hidden space-y-5 lg:block">
              <CampaignDonateCard
                campaign={campaign}
                slug={slug!}
                onReport={() => setReportOpen(true)}
              />

              {/* Campaign details + payment merged */}
              <Card>
                <SectionTitle icon={TagIcon} title="Campaign Details" compact />
                <dl className="space-y-3 text-sm">
                  <DetailRow icon={TagIcon} label="Category" value={campaign.category.name} />
                  <DetailRow icon={MapPinIcon} label="Location" value={campaign.city ? `${campaign.city}, ${campaign.location}` : campaign.location} />
                  <DetailRow icon={CalendarDaysIcon} label="Deadline" value={formatDate(campaign.deadline)} />
                  <DetailRow icon={CalendarDaysIcon} label="Created" value={formatDate(campaign.created_at)} />
                  {campaign.view_count != null && (
                    <DetailRow icon={EyeIcon} label="Page views" value={campaign.view_count.toLocaleString()} />
                  )}
                  <DetailRow icon={UserGroupIcon} label="Donors" value={String(campaign.donor_count)} />
                </dl>
              </Card>

              {/* Owner */}
              <Card>
                <SectionTitle title="Campaign Organizer" compact />
                <OwnerProfile owner={campaign.owner} location={campaign.city || campaign.location} />
              </Card>

              {/* Recent donations */}
              <Card>
                <SectionTitle
                  icon={HeartIcon}
                  title="Recent Donations"
                  subtitle={donations.length > 0 ? `${donations.length} recent` : undefined}
                  compact
                />
                {donations.length > 0 ? (
                  <div className="space-y-2">
                    {donations.slice(0, 6).map(d => (
                      <DonationRow key={d.id} donation={d} />
                    ))}
                  </div>
                ) : (
                  <div className="rounded-xl bg-gray-50 dark:bg-gray-800/40 px-4 py-6 text-center">
                    <HeartIcon className="mx-auto h-7 w-7 text-gray-300 dark:text-gray-600 mb-2" />
                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400">No donations yet</p>
                    <p className="text-xs text-gray-500 mt-1">Be the first supporter</p>
                  </div>
                )}
              </Card>

              {/* Top donors */}
              {topDonors && topDonors.length > 0 && (
                <Card>
                  <SectionTitle title="Top Supporters" compact />
                  <div className="space-y-3">
                    {topDonors.map((d, i) => (
                      <div key={i} className="flex items-center gap-3">
                        <span className={cn(
                          'flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold',
                          i === 0 ? 'bg-amber-100 text-amber-700' : i === 1 ? 'bg-gray-200 text-gray-600' : i === 2 ? 'bg-orange-100 text-orange-700' : 'bg-primary/10 text-primary',
                        )}>
                          {i + 1}
                        </span>
                        {d.avatar ? (
                          <img src={d.avatar} alt="" className="h-8 w-8 rounded-full object-cover" />
                        ) : (
                          <Avatar name={d.name} size="sm" />
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium">{d.name}</p>
                        </div>
                        <span className="text-sm font-bold text-primary">{formatCurrency(d.total)}</span>
                      </div>
                    ))}
                  </div>
                </Card>
              )}

              {/* Trust */}
              <Card className="bg-primary/5 border-primary/10">
                <div className="flex gap-3">
                  <ShieldCheckIcon className="h-8 w-8 shrink-0 text-primary" />
                  <div>
                    <p className="font-semibold text-sm text-gray-900 dark:text-white">Verified & Secure</p>
                    <p className="text-xs text-gray-600 dark:text-gray-400 mt-1 leading-relaxed">
                      This campaign was reviewed by ilacaawi. Donations are processed securely via Stripe, ZAAD, or eDahab.
                    </p>
                  </div>
                </div>
              </Card>
            </div>

            {/* Mobile-only sidebar sections below main content */}
            <div className="space-y-5 lg:hidden lg:col-span-1">
              <Card>
                <SectionTitle icon={TagIcon} title="Campaign Details" compact />
                <dl className="space-y-3 text-sm">
                  <DetailRow icon={TagIcon} label="Category" value={campaign.category.name} />
                  <DetailRow icon={MapPinIcon} label="Location" value={campaign.city ? `${campaign.city}, ${campaign.location}` : campaign.location} />
                  <DetailRow icon={CalendarDaysIcon} label="Deadline" value={formatDate(campaign.deadline)} />
                  <DetailRow icon={UserGroupIcon} label="Donors" value={String(campaign.donor_count)} />
                </dl>
              </Card>

              <Card>
                <SectionTitle title="Campaign Organizer" compact />
                <OwnerProfile owner={campaign.owner} location={campaign.city || campaign.location} />
              </Card>

              <Card>
                <SectionTitle icon={HeartIcon} title="Recent Donations" compact />
                {donations.length > 0 ? (
                  <div className="space-y-2">
                    {donations.slice(0, 4).map(d => (
                      <DonationRow key={d.id} donation={d} />
                    ))}
                  </div>
                ) : (
                  <div className="rounded-xl bg-gray-50 px-4 py-6 text-center dark:bg-gray-800/40">
                    <p className="text-sm text-gray-500">No donations yet</p>
                  </div>
                )}
              </Card>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Mobile sticky donate bar */}
      {canDonate && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-gray-200 bg-white/95 p-4 shadow-[0_-4px_20px_rgba(0,0,0,0.08)] backdrop-blur lg:hidden dark:border-gray-800 dark:bg-gray-950/95">
          <div className="mx-auto flex max-w-lg items-center gap-3">
            <div className="min-w-0 flex-1">
              <p className="text-xs text-gray-500">{campaign.progress_percentage}% funded</p>
              <p className="truncate font-bold text-primary">{formatCurrency(campaign.raised_amount)} raised</p>
            </div>
            <Link to={`/campaigns/${slug}/donate`} className="shrink-0">
              <Button size="md">{t('campaign.donate')}</Button>
            </Link>
          </div>
        </div>
      )}

      <Modal isOpen={reportOpen} onClose={() => setReportOpen(false)} title="Report Campaign">
        <Textarea value={reportReason} onChange={e => setReportReason(e.target.value)} placeholder="Reason for reporting..." />
        <Button
          fullWidth
          className="mt-4"
          onClick={() => reportMutation.mutate()}
          isLoading={reportMutation.isPending}
          disabled={!reportReason.trim()}
        >
          Submit Report
        </Button>
      </Modal>
    </>
  )
}

function SectionTitle({
  title,
  subtitle,
  icon: Icon,
  compact,
}: {
  title: string
  subtitle?: string
  icon?: ComponentType<{ className?: string }>
  compact?: boolean
}) {
  return (
    <div className={cn('flex items-start gap-2', compact ? 'mb-4' : 'mb-5')}>
      {Icon && <Icon className="h-5 w-5 text-primary shrink-0 mt-0.5" />}
      <div>
        <h2 className={cn('font-bold text-gray-900 dark:text-white', compact ? 'text-base' : 'text-xl')}>{title}</h2>
        {subtitle && <p className="text-xs text-gray-500 mt-0.5">{subtitle}</p>}
      </div>
    </div>
  )
}

function StatBox({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className="px-4 py-4 sm:px-5 border-r last:border-r-0 border-gray-100 dark:border-gray-800">
      <p className={cn('text-lg sm:text-xl font-bold', highlight ? 'text-primary' : 'text-gray-900 dark:text-white')}>
        {value}
      </p>
      <p className="text-xs text-gray-500 mt-0.5">{label}</p>
    </div>
  )
}

function DetailRow({
  icon: Icon,
  label,
  value,
}: {
  icon: ComponentType<{ className?: string }>
  label: string
  value: string
}) {
  return (
    <div className="flex items-start gap-3">
      <Icon className="h-4 w-4 text-gray-400 shrink-0 mt-0.5" />
      <div className="min-w-0 flex-1">
        <dt className="text-xs text-gray-500">{label}</dt>
        <dd className="font-medium text-gray-900 dark:text-white break-words">{value}</dd>
      </div>
    </div>
  )
}

function DocLink({ href, label }: { href: string; label: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center gap-3 rounded-xl border border-gray-200 dark:border-gray-700 px-4 py-3 hover:border-primary hover:bg-primary/5 transition-colors"
    >
      <DocumentIcon className="h-5 w-5 text-primary shrink-0" />
      <span className="text-sm font-medium text-gray-900 dark:text-white">{label}</span>
    </a>
  )
}

function Avatar({ name, src, size = 'md' }: { name: string; src?: string; size?: 'sm' | 'md' }) {
  const initials = name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
  const sizes = { sm: 'h-8 w-8 text-xs', md: 'h-10 w-10 text-sm' }
  if (src) {
    return <img src={getImageUrl(src)} alt={name} className={cn('rounded-full object-cover shrink-0', sizes[size])} />
  }
  return (
    <div className={cn('rounded-full bg-primary/10 flex items-center justify-center font-bold text-primary shrink-0', sizes[size])}>
      {initials}
    </div>
  )
}

function OwnerProfile({ owner, location }: { owner: UserPublic; location?: string }) {
  return (
    <div className="space-y-4">
      <div className="flex items-start gap-3">
        <Avatar name={owner.full_name} src={owner.avatar} size="md" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-semibold text-gray-900 dark:text-white">{owner.full_name}</span>
            {owner.is_verified && (
              <span className="inline-flex items-center gap-0.5 rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                <CheckBadgeIcon className="h-3 w-3" />
                Verified
              </span>
            )}
          </div>
          {(owner.city || location) && (
            <p className="mt-1 flex items-center gap-1 text-sm text-gray-500">
              <MapPinIcon className="h-3.5 w-3.5 shrink-0" />
              {owner.city || location}
            </p>
          )}
        </div>
      </div>
      {owner.bio && (
        <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-400 break-words border-t border-gray-100 dark:border-gray-800 pt-3">
          {owner.bio}
        </p>
      )}
      <div className="flex flex-wrap gap-3 border-t border-gray-100 dark:border-gray-800 pt-3">
        {owner.created_at && (
          <span className="inline-flex items-center gap-1 text-xs text-gray-500">
            <CalendarDaysIcon className="h-3.5 w-3.5" />
            Joined {formatDate(owner.created_at, 'en-US', { month: 'short', year: 'numeric' })}
          </span>
        )}
        {owner.campaign_count != null && owner.campaign_count > 0 && (
          <span className="inline-flex items-center gap-1 text-xs text-gray-500">
            <TagIcon className="h-3.5 w-3.5" />
            {owner.campaign_count} campaign{owner.campaign_count === 1 ? '' : 's'}
          </span>
        )}
      </div>
    </div>
  )
}

function DonationRow({ donation }: { donation: Donation }) {
  const name = donation.is_anonymous
    ? 'Anonymous Donor'
    : donation.donor_display_name ?? donation.donor?.full_name ?? 'Supporter'
  const avatar = !donation.is_anonymous ? donation.donor?.avatar : undefined

  return (
    <div className="flex items-center gap-3 rounded-xl bg-gray-50 dark:bg-gray-800/40 px-3 py-2.5">
      <Avatar name={name} src={avatar} size="sm" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-gray-900 dark:text-white">{name}</p>
        <p className="text-xs text-gray-400">{formatRelativeTime(donation.created_at)}</p>
      </div>
      <span className="shrink-0 text-sm font-bold text-primary">{formatCurrency(donation.amount)}</span>
    </div>
  )
}
