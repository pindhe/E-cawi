import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ChatBubbleLeftRightIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  HeartIcon,
  SparklesIcon,
  UserGroupIcon,
} from '@heroicons/react/24/outline'
import Button from '@/components/ui/Button'
import Card from '@/components/ui/Card'
import { getCampaignDonations, getCampaignTopDonors } from '@/services/donationService'
import { cn, formatCurrency, formatRelativeTime, getImageUrl } from '@/lib/utils'
import type { Campaign, Donation, PaymentMethod } from '@/types'

const PAYMENT_METHOD_LABEL: Record<PaymentMethod, string> = {
  zaad: 'ZAAD',
  edahab: 'eDahab',
  stripe: 'Card',
  bank: 'Bank Transfer',
}

function getDonorName(donation: Donation): string {
  if (donation.is_anonymous) return 'Anonymous Supporter'
  return donation.donor_display_name || donation.donor?.full_name || 'Community Supporter'
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'CS'
  return parts.map(p => p[0]).join('').slice(0, 2).toUpperCase()
}

function DonorAvatar({ donation }: { donation: Donation }) {
  const name = getDonorName(donation)
  const avatarSrc = !donation.is_anonymous ? donation.donor?.avatar : undefined
  if (avatarSrc) {
    return (
      <img
        src={getImageUrl(avatarSrc)}
        alt={name}
        className="h-9 w-9 shrink-0 rounded-full object-cover border border-slate-200 dark:border-slate-700"
      />
    )
  }
  return (
    <div
      className={cn(
        'flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold',
        donation.is_anonymous
          ? 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
          : 'bg-primary/10 text-primary',
      )}
    >
      {getInitials(name)}
    </div>
  )
}

export function LiveDonorTicker({
  slug,
  donorCount,
  className,
}: {
  slug: string
  donorCount: number
  className?: string
}) {
  const [activeIndex, setActiveIndex] = useState(0)
  const [paused, setPaused] = useState(false)

  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches

  const { data: donations = [] } = useQuery({
    queryKey: ['campaign-donations', slug],
    queryFn: () => getCampaignDonations(slug, 50),
    enabled: !!slug,
    refetchInterval: 15000,
  })

  useEffect(() => {
    if (paused || prefersReducedMotion || donations.length <= 1) return
    const timer = window.setInterval(() => {
      setActiveIndex(prev => (prev + 1) % donations.length)
    }, 4500)
    return () => window.clearInterval(timer)
  }, [paused, prefersReducedMotion, donations.length])

  if (donations.length === 0) return null

  const safeIndex = activeIndex % donations.length
  const current = donations[safeIndex]
  const displayName = getDonorName(current)
  const methodLabel = PAYMENT_METHOD_LABEL[current.payment_method] || current.payment_method

  const handleStep = (delta: number) => {
    setActiveIndex(prev => (prev + delta + donations.length) % donations.length)
  }

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className={cn(
        'flex flex-col gap-2.5 rounded-2xl border border-slate-200/90 bg-white px-3.5 py-3 shadow-sm dark:border-slate-800 dark:bg-slate-900/80 sm:flex-row sm:items-center sm:justify-between sm:px-4',
        className,
      )}
    >
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-emerald-50 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden />
          <span>Live Ticker</span>
        </span>

        <div className="min-w-0 flex-1 overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs sm:text-sm"
            >
              <span className="font-semibold text-slate-950 dark:text-white truncate max-w-[160px] sm:max-w-none">
                {displayName}
              </span>
              <span className="text-slate-500 dark:text-slate-400">gave</span>
              <span className="font-bold text-primary tabular-nums">
                {formatCurrency(current.amount)}
              </span>
              <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                {methodLabel}
              </span>
              <span className="text-xs text-slate-400 dark:text-slate-500">
                · {formatRelativeTime(current.created_at)}
              </span>
              {current.message && (
                <span className="hidden truncate text-xs italic text-slate-600 dark:text-slate-300 xl:inline xl:max-w-xs">
                  &ldquo;{current.message}&rdquo;
                </span>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      <div className="flex shrink-0 items-center justify-between gap-3 sm:justify-end">
        <a
          href="#donor-wall"
          className="inline-flex min-h-9 items-center text-xs font-semibold text-primary transition-colors hover:text-primary-dark hover:underline tabular-nums"
        >
          View all ({donorCount})
        </a>

        {donations.length > 1 && (
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => handleStep(-1)}
              aria-label="Previous recent contribution"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition-colors hover:border-slate-300 hover:text-slate-900 dark:border-slate-700 dark:text-slate-400 dark:hover:text-white"
            >
              <ChevronLeftIcon className="h-4 w-4" />
            </button>
            <span className="min-w-[2.5rem] text-center text-[11px] font-medium text-slate-400 tabular-nums">
              {safeIndex + 1}/{donations.length}
            </span>
            <button
              type="button"
              onClick={() => handleStep(1)}
              aria-label="Next recent contribution"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition-colors hover:border-slate-300 hover:text-slate-900 dark:border-slate-700 dark:text-slate-400 dark:hover:text-white"
            >
              <ChevronRightIcon className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

type WallTab = 'all' | 'messages' | 'top'

export default function LiveDonorWall({
  campaign,
  slug,
  canDonate,
}: {
  campaign: Campaign
  slug: string
  canDonate: boolean
}) {
  const [activeTab, setActiveTab] = useState<WallTab>('all')
  const [showAll, setShowAll] = useState(false)

  const { data: donations = [], isLoading: donationsLoading } = useQuery({
    queryKey: ['campaign-donations', slug],
    queryFn: () => getCampaignDonations(slug, 50),
    enabled: !!slug,
    refetchInterval: 15000,
  })

  const { data: topDonors = [] } = useQuery({
    queryKey: ['campaign-top-donors', slug],
    queryFn: () => getCampaignTopDonors(slug),
    enabled: !!slug,
    refetchInterval: 30000,
  })

  const messageDonations = useMemo(
    () => donations.filter(d => Boolean(d.message?.trim())),
    [donations],
  )

  const visibleList = activeTab === 'messages' ? messageDonations : donations
  const displayedDonations = showAll ? visibleList : visibleList.slice(0, 5)

  return (
    <Card id="donor-wall" padding="xs" className="scroll-mt-24 shadow-[0_2px_16px_rgba(0,0,0,0.06)] md:!p-5">
      {/* Header */}
      <div className="flex flex-col gap-3 border-b border-slate-100 pb-4 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <HeartIcon className="h-5 w-5 text-primary" />
            <h2 className="font-display text-base font-bold text-slate-950 dark:text-white md:text-xl">
              Donor Wall &amp; Messages
            </h2>
          </div>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-semibold text-slate-700 tabular-nums dark:text-slate-200">
              {campaign.donor_count}
            </span>{' '}
            total supporter{campaign.donor_count === 1 ? '' : 's'} ·{' '}
            <span className="font-semibold text-slate-700 tabular-nums dark:text-slate-200">
              {messageDonations.length}
            </span>{' '}
            encouraging note{messageDonations.length === 1 ? '' : 's'}
          </p>
        </div>

        {canDonate && (
          <Link to={`/campaigns/${slug}/donate`} className="w-full shrink-0 sm:w-auto">
            <Button size="sm" variant="outline" fullWidth className="min-h-10 sm:w-auto">
              <HeartIcon className="h-4 w-4 text-primary" />
              <span>Donate &amp; Sign Wall</span>
            </Button>
          </Link>
        )}
      </div>

      {/* Filter Tabs */}
      <div
        role="tablist"
        aria-label="Donor wall views"
        className="mt-4 flex flex-nowrap items-center gap-2 overflow-x-auto no-scrollbar pb-0.5"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'all'}
          onClick={() => {
            setActiveTab('all')
            setShowAll(false)
          }}
          className={cn(
            'inline-flex min-h-10 shrink-0 whitespace-nowrap items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors',
            activeTab === 'all'
              ? 'border-slate-950 bg-slate-950 text-white dark:border-primary dark:bg-primary dark:text-white'
              : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-950 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300',
          )}
        >
          <UserGroupIcon className="h-3.5 w-3.5" />
          <span>Recent ({donations.length})</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'messages'}
          onClick={() => {
            setActiveTab('messages')
            setShowAll(false)
          }}
          className={cn(
            'inline-flex min-h-10 shrink-0 whitespace-nowrap items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors',
            activeTab === 'messages'
              ? 'border-slate-950 bg-slate-950 text-white dark:border-primary dark:bg-primary dark:text-white'
              : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-950 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300',
          )}
        >
          <ChatBubbleLeftRightIcon className="h-3.5 w-3.5" />
          <span>Messages ({messageDonations.length})</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'top'}
          onClick={() => setActiveTab('top')}
          className={cn(
            'inline-flex min-h-10 shrink-0 whitespace-nowrap items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors',
            activeTab === 'top'
              ? 'border-slate-950 bg-slate-950 text-white dark:border-primary dark:bg-primary dark:text-white'
              : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-950 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300',
          )}
        >
          <SparklesIcon className="h-3.5 w-3.5" />
          <span>Top Supporters ({topDonors.length})</span>
        </button>
      </div>

      {/* Content */}
      <div className="mt-4">
        {donationsLoading ? (
          <div className="space-y-3">
            {[0, 1, 2].map(idx => (
              <div
                key={idx}
                className="h-16 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800/60"
              />
            ))}
          </div>
        ) : activeTab === 'top' ? (
          topDonors.length > 0 ? (
            <div className="divide-y divide-slate-100 rounded-xl border border-slate-100 dark:divide-slate-800 dark:border-slate-800">
              {topDonors.map((donor, idx) => (
                <div
                  key={`${donor.name}-${idx}`}
                  className="flex items-center justify-between gap-3 px-3.5 py-3"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="w-6 shrink-0 font-display text-xs font-bold text-slate-400 tabular-nums">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                      {getInitials(donor.name)}
                    </div>
                    <span className="truncate text-sm font-semibold text-slate-950 dark:text-white">
                      {donor.name}
                    </span>
                  </div>
                  <span className="shrink-0 font-display text-sm font-bold text-primary tabular-nums">
                    {formatCurrency(donor.total)}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="rounded-xl bg-slate-50 py-8 text-center text-sm text-slate-500 dark:bg-slate-800/40 dark:text-slate-400">
              Top public supporters will appear here as named donations arrive.
            </p>
          )
        ) : displayedDonations.length > 0 ? (
          <>
            <div className="space-y-3">
              {displayedDonations.map(donation => {
                const displayName = getDonorName(donation)
                const methodLabel = PAYMENT_METHOD_LABEL[donation.payment_method] || donation.payment_method
                return (
                  <div
                    key={donation.id}
                    className="rounded-xl border border-slate-100 bg-slate-50/60 p-3.5 transition-colors hover:border-slate-200 dark:border-slate-800 dark:bg-slate-900/50 dark:hover:border-slate-700"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <DonorAvatar donation={donation} />
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="truncate text-sm font-semibold text-slate-950 dark:text-white">
                              {displayName}
                            </span>
                            <span className="rounded bg-white px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-500 border border-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                              {methodLabel}
                            </span>
                          </div>
                          <p className="text-xs text-slate-400 dark:text-slate-500">
                            {formatRelativeTime(donation.created_at)}
                          </p>
                        </div>
                      </div>

                      <span className="shrink-0 font-display text-sm font-bold text-primary tabular-nums sm:text-base">
                        {formatCurrency(donation.amount)}
                      </span>
                    </div>

                    {donation.message?.trim() && (
                      <blockquote className="mt-2.5 border-l-2 border-primary/40 pl-3 text-xs leading-relaxed text-slate-700 dark:text-slate-300 sm:text-sm">
                        &ldquo;{donation.message.trim()}&rdquo;
                      </blockquote>
                    )}
                  </div>
                )
              })}
            </div>

            {visibleList.length > 5 && (
              <div className="mt-4 text-center">
                <button
                  type="button"
                  onClick={() => setShowAll(prev => !prev)}
                  className="text-xs font-semibold text-primary transition-colors hover:text-primary-dark hover:underline"
                >
                  {showAll
                    ? 'Show fewer contributions'
                    : `Show all ${visibleList.length} contributions`}
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-8 text-center dark:border-slate-800 dark:bg-slate-900/40">
            <HeartIcon className="mx-auto h-7 w-7 text-slate-400" />
            <p className="mt-2 text-sm font-semibold text-slate-800 dark:text-slate-200">
              {activeTab === 'messages'
                ? 'No encouraging messages yet'
                : 'No recorded contributions yet'}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Be the first to donate and share an encouraging message on this campaign wall.
            </p>
            {canDonate && (
              <Link to={`/campaigns/${slug}/donate`} className="mt-4 inline-block">
                <Button size="sm">Make the First Gift</Button>
              </Link>
            )}
          </div>
        )}
      </div>
    </Card>
  )
}
