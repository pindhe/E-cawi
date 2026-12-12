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
  CalendarDaysIcon,
  EyeIcon,
  TagIcon,
  ShieldCheckIcon,
  ChevronRightIcon,
  ArrowsPointingOutIcon,
} from '@heroicons/react/24/outline'
import SEOHead from '../components/layout/SEOHead'
import Badge from '../components/ui/Badge'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import Textarea from '../components/ui/Textarea'
import Modal from '../components/ui/Modal'
import ImageLightbox from '../components/ui/ImageLightbox'
import CampaignDonateCard from '../components/campaigns/CampaignDonateCard'
import FundingProgressCard from '../components/campaigns/FundingProgressCard'
import LiveDonorWall, { LiveDonorTicker } from '../components/campaigns/LiveDonorWall'
import { getCampaign, addComment, reportCampaign } from '../services/campaignService'
import { formatDate, formatRelativeTime, formatCompactStat, getImageUrl, getCampaignHeroImage, cn } from '../lib/utils'
import { useAuth } from '../contexts/AuthContext'
import type { UserPublic } from '../types'

export default function CampaignDetailPage() {
  const { slug } = useParams<{ slug: string }>()
  const { t } = useTranslation()
  const { isAuthenticated } = useAuth()
  const queryClient = useQueryClient()
  const [comment, setComment] = useState('')
  const [reportOpen, setReportOpen] = useState(false)
  const [reportReason, setReportReason] = useState('')
  const [lightbox, setLightbox] = useState<{ src: string; alt: string; caption?: string } | null>(null)

  const { data: campaign, isLoading } = useQuery({
    queryKey: ['campaign', slug],
    queryFn: () => getCampaign(slug!),
    enabled: !!slug,
    refetchOnMount: 'always',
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

  const heroImage = getCampaignHeroImage(campaign)
  const canDonate = campaign.status === 'approved' && campaign.days_left > 0 && !campaign.is_expired
  const storyText = campaign.story || campaign.description

  return (
    <>
      <SEOHead title={campaign.title} description={campaign.description} />
      <div className={cn(
        'campaign-detail-root mx-auto w-full max-w-7xl min-w-0 px-3 py-3 md:px-6 md:py-6 lg:py-8',
        canDonate ? 'pb-[calc(5.25rem+env(safe-area-inset-bottom))] lg:pb-8' : 'pb-4 safe-bottom md:pb-8',
      )}>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3 md:space-y-5">
          {/* Breadcrumb — hidden on small mobile */}
          <nav className="hidden items-center gap-1 text-xs text-gray-500 sm:flex md:text-sm">
            <Link to="/" className="hover:text-primary transition-colors">Home</Link>
            <ChevronRightIcon className="h-3.5 w-3.5 md:h-4 md:w-4" />
            <Link to="/search" className="hover:text-primary transition-colors">Campaigns</Link>
            <ChevronRightIcon className="h-3.5 w-3.5 md:h-4 md:w-4" />
            <span className="max-w-[160px] truncate font-medium text-gray-900 dark:text-white md:max-w-none">
              {campaign.title}
            </span>
          </nav>

          {campaign.status === 'pending' && (
            <div className="flex items-start gap-2.5 rounded-[14px] border border-amber-200 bg-amber-50 px-3 py-2.5 text-xs text-amber-900 md:gap-3 md:px-4 md:py-3 md:text-sm dark:border-amber-800/50 dark:bg-amber-950/30 dark:text-amber-100">
              <ClockIcon className="mt-0.5 h-4 w-4 shrink-0 md:h-5 md:w-5" />
              <p>This campaign is awaiting admin approval. Donations will open once it is verified and published.</p>
            </div>
          )}

          {/* Hero — compact on mobile */}
          <div>
            <button
              type="button"
              className="group relative block h-[200px] w-full cursor-zoom-in overflow-hidden rounded-[18px] shadow-[0_4px_20px_rgba(0,0,0,0.12)] md:h-64 lg:h-72"
              onClick={() => setLightbox({ src: heroImage, alt: campaign.title, caption: campaign.title })}
              aria-label={`View full image for ${campaign.title}`}
            >
              <img
                src={heroImage}
                alt={campaign.title}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent md:from-black/85 md:via-black/40" />
              <span className="absolute right-2.5 top-2.5 flex items-center gap-1 rounded-full bg-black/45 px-2 py-1 text-[10px] font-medium text-white backdrop-blur-sm md:right-4 md:top-4 md:gap-1.5 md:px-3 md:py-1.5 md:text-xs lg:opacity-0 lg:transition-opacity lg:group-hover:opacity-100">
                <ArrowsPointingOutIcon className="h-3.5 w-3.5 md:h-4 md:w-4" />
                View full
              </span>
              {/* Desktop overlay title */}
              <div className="pointer-events-none absolute bottom-0 left-0 right-0 hidden p-5 text-left text-white md:block md:p-7">
                <div className="mb-2 flex flex-wrap gap-2">
                  {campaign.is_verified && (
                    <Badge variant="success">
                      <CheckBadgeIcon className="h-3 w-3" /> {t('campaign.verified')}
                    </Badge>
                  )}
                  {campaign.is_emergency && <Badge variant="danger">{t('campaign.emergency')}</Badge>}
                  {campaign.is_featured && <Badge variant="accent">Featured</Badge>}
                  {campaign.status === 'pending' && <Badge variant="accent">Pending Review</Badge>}
                </div>
                <h1 className="text-2xl font-bold leading-tight lg:text-4xl">
                  {campaign.title}
                </h1>
                <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-white/85">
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
            </button>

            {/* Mobile title block — below hero for readability */}
            <div className="mt-2.5 md:hidden">
              <div className="mb-1.5 flex flex-wrap gap-1.5">
                {campaign.is_verified && (
                  <Badge variant="success">
                    <CheckBadgeIcon className="h-3 w-3" /> {t('campaign.verified')}
                  </Badge>
                )}
                {campaign.is_emergency && <Badge variant="danger">{t('campaign.emergency')}</Badge>}
                {campaign.is_featured && <Badge variant="accent">Featured</Badge>}
                {campaign.status === 'pending' && <Badge variant="accent">Pending</Badge>}
              </div>
              <h1 className="text-lg font-bold leading-snug text-gray-900 dark:text-white">
                {campaign.title}
              </h1>
              {(campaign.city || campaign.location) && (
                <p className="mt-1 flex items-center gap-1 text-xs text-gray-500">
                  <MapPinIcon className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{campaign.city ? `${campaign.city}, ${campaign.location}` : campaign.location}</span>
                </p>
              )}
            </div>
          </div>

          <LiveDonorTicker slug={slug!} donorCount={campaign.donor_count} />

          <div className="grid min-w-0 items-start gap-3 md:gap-5 lg:grid-cols-3 lg:gap-8">
            {/* Main column */}
            <div className="min-w-0 space-y-3 md:space-y-5 lg:col-span-2">
              <FundingProgressCard
                campaign={campaign}
                actions={
                  <CampaignDonateCard
                    campaign={campaign}
                    slug={slug!}
                    onReport={() => setReportOpen(true)}
                    compact
                  />
                }
              />

              {/* Story */}
              <Card padding="xs" className="shadow-[0_2px_16px_rgba(0,0,0,0.06)] md:!p-5">
                <SectionTitle icon={DocumentIcon} title="Campaign Story" />
                {campaign.description && campaign.description !== campaign.story && (
                  <div className="mb-3 rounded-[14px] border border-primary/15 bg-primary/5 px-3 py-2.5 md:mb-4 md:px-4 md:py-3">
                    <p className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-primary">Summary</p>
                    <p className="text-[13px] leading-relaxed text-gray-700 break-words hyphens-auto dark:text-gray-300 md:text-sm">
                      {campaign.description}
                    </p>
                  </div>
                )}
                {storyText ? (
                  <p className="whitespace-pre-wrap break-words text-[13px] leading-[1.65] text-gray-700 hyphens-auto dark:text-gray-300 md:text-sm md:leading-relaxed">
                    {storyText}
                  </p>
                ) : (
                  <p className="rounded-[14px] bg-gray-50 px-3 py-5 text-center text-xs text-gray-500 dark:bg-gray-800/40 md:text-sm">
                    The organizer has not added a detailed story yet.
                  </p>
                )}
              </Card>

              {campaign.gallery && campaign.gallery.length > 0 && (
                <Card padding="xs" className="md:!p-5">
                  <SectionTitle title="Photo Gallery" subtitle={`${campaign.gallery.length} photos`} />
                  <div className="grid grid-cols-2 gap-2 md:grid-cols-3 md:gap-3">
                    {campaign.gallery.map(img => (
                      <figure key={img.id} className="group relative overflow-hidden rounded-xl">
                        <button
                          type="button"
                          className="block w-full cursor-zoom-in"
                          onClick={() => setLightbox({
                            src: getImageUrl(img.image),
                            alt: img.caption || 'Campaign photo',
                            caption: img.caption || campaign.title,
                          })}
                          aria-label={img.caption ? `View ${img.caption}` : 'View campaign photo'}
                        >
                          <img
                            src={getImageUrl(img.image)}
                            alt={img.caption || 'Campaign photo'}
                            className="h-36 w-full object-cover transition-transform group-hover:scale-105"
                          />
                        </button>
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
                <Card padding="xs" className="md:!p-5">
                  <SectionTitle icon={ShieldCheckIcon} title="Verification Documents" subtitle="Reviewed by E-cawi team" />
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
                <Card padding="xs" className="md:!p-5">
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

              <LiveDonorWall campaign={campaign} slug={slug!} canDonate={canDonate} />

              <Card padding="xs" className="md:!p-5">
                <SectionTitle title="Comments" subtitle={`${campaign.comments?.length ?? 0} comments`} />
                {isAuthenticated ? (
                  <div className="mb-4 flex flex-col gap-2 md:mb-5">
                    <Textarea
                      value={comment}
                      onChange={e => setComment(e.target.value)}
                      placeholder="Share your support or ask a question..."
                      className="flex-1 text-base sm:text-sm"
                    />
                    <Button
                      onClick={() => commentMutation.mutate()}
                      isLoading={commentMutation.isPending}
                      disabled={!comment.trim()}
                      fullWidth
                      className="min-h-11 md:w-auto md:self-end"
                    >
                      Post
                    </Button>
                  </div>
                ) : (
                  <p className="mb-4 text-xs text-gray-500 md:mb-5 md:text-sm">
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

            {/* Sidebar — desktop */}
            <div className="hidden min-w-0 space-y-3 lg:block lg:space-y-5">
              <CampaignDonateCard
                campaign={campaign}
                slug={slug!}
                onReport={() => setReportOpen(true)}
              />

              {/* Campaign details + payment merged */}
              <Card>
                <SectionTitle icon={TagIcon} title="Campaign Details" compact />
                <dl className="space-y-3 text-sm">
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
              <Card padding="xs" className="md:!p-5">
                <SectionTitle title="Campaign Organizer" compact />
                <OwnerProfile owner={campaign.owner} location={campaign.city || campaign.location} />
              </Card>

              {/* Trust */}
              <Card className="bg-primary/5 border-primary/10">
                <div className="flex gap-3">
                  <ShieldCheckIcon className="h-8 w-8 shrink-0 text-primary" />
                  <div>
                    <p className="font-semibold text-sm text-gray-900 dark:text-white">Verified & Secure</p>
                    <p className="text-xs text-gray-600 dark:text-gray-400 mt-1 leading-relaxed">
                      This campaign was reviewed by E-cawi. Donations are processed securely via Stripe, ZAAD, or eDahab.
                    </p>
                  </div>
                </div>
              </Card>
            </div>

            {/* Mobile sidebar sections */}
            <div className="min-w-0 space-y-3 lg:hidden md:space-y-4">
              <Card padding="xs" className="md:!p-5">
                <SectionTitle icon={TagIcon} title="Campaign Details" compact />
                <dl className="space-y-3 text-sm">
                  <DetailRow icon={MapPinIcon} label="Location" value={campaign.city ? `${campaign.city}, ${campaign.location}` : campaign.location} />
                  <DetailRow icon={CalendarDaysIcon} label="Deadline" value={formatDate(campaign.deadline)} />
                  <DetailRow icon={UserGroupIcon} label="Donors" value={String(campaign.donor_count)} />
                </dl>
              </Card>

              <Card padding="xs" className="md:!p-5">
                <SectionTitle title="Campaign Organizer" compact />
                <OwnerProfile owner={campaign.owner} location={campaign.city || campaign.location} />
              </Card>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Mobile sticky donate bar */}
      {canDonate && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-gray-200/90 bg-white/95 px-3 py-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] shadow-[0_-4px_24px_rgba(0,0,0,0.1)] backdrop-blur-md lg:hidden dark:border-gray-800 dark:bg-gray-950/95">
          <div className="mx-auto flex max-w-lg min-w-0 items-center gap-2.5">
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-gray-500">
                {campaign.progress_percentage}% funded
              </p>
              <p className="truncate text-sm font-bold text-primary">
                {formatCompactStat(campaign.raised_amount, 'currency')}
                <span className="ml-1 text-xs font-normal text-gray-500">raised</span>
              </p>
            </div>
            <Link to={`/campaigns/${slug}/donate`} className="shrink-0">
              <Button size="md" className="min-h-12 min-w-[7rem] rounded-[14px] px-5 shadow-lg shadow-primary/20">
                {t('campaign.donate')}
              </Button>
            </Link>
          </div>
        </div>
      )}

      <ImageLightbox
        open={!!lightbox}
        onClose={() => setLightbox(null)}
        src={lightbox?.src ?? ''}
        alt={lightbox?.alt ?? ''}
        caption={lightbox?.caption}
      />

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
    <div className={cn('flex items-start gap-2', compact ? 'mb-3' : 'mb-3 md:mb-4')}>
      {Icon && <Icon className="mt-0.5 h-4 w-4 shrink-0 text-primary md:h-5 md:w-5" />}
      <div className="min-w-0">
        <h2 className={cn('font-bold text-gray-900 dark:text-white', compact ? 'text-sm md:text-base' : 'text-base md:text-xl')}>{title}</h2>
        {subtitle && <p className="mt-0.5 text-[11px] text-gray-500 md:text-xs">{subtitle}</p>}
      </div>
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
      className="flex min-h-12 items-center gap-2.5 rounded-[14px] border border-gray-200 px-3 py-2.5 transition-colors hover:border-primary hover:bg-primary/5 dark:border-gray-700 md:gap-3 md:px-4 md:py-3"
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
