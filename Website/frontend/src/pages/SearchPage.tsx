import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import {
  AdjustmentsHorizontalIcon,
  ArrowRightIcon,
  CheckBadgeIcon,
  ChevronRightIcon,
  ExclamationTriangleIcon,
  FunnelIcon,
  HomeIcon,
  MapPinIcon,
  ShieldCheckIcon,
  SparklesIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline'
import SEOHead from '@/components/layout/SEOHead'
import CampaignGrid from '@/components/campaigns/CampaignGrid'
import SearchBar from '@/components/campaigns/SearchBar'
import Select from '@/components/ui/Select'
import Button from '@/components/ui/Button'
import Pagination from '@/components/ui/Pagination'
import { getCampaigns, getCategories, getLocations, getPublicStats } from '@/services/campaignService'
import { cn, formatCompactStat, formatCurrency } from '@/lib/utils'
import { useOpenCreateCampaignFromHere } from '@/hooks/useOpenCreateCampaignFromHere'
import { useAuth } from '@/contexts/AuthContext'
import type { CampaignFilters, Category, LocationOption } from '@/types'

const PAGE_SIZE = 9

const DEFAULT_CITIES = ['Hargeisa', 'Burao', 'Berbera', 'Borama', 'Gabiley', 'Erigavo']

const fundingStatusOptions = [
  { value: '', label: 'All Funding Stages' },
  { value: 'in_progress', label: 'Under Goal (In Progress)' },
  { value: 'over_50', label: '50%+ Funded (Momentum)' },
  { value: 'almost_funded', label: '75%+ (Almost Funded)' },
  { value: 'early', label: 'Early Stage (Under 50%)' },
  { value: 'funded', label: 'Goal Reached (100%+)' },
]

const sortOptions = [
  { value: '', label: 'Recommended' },
  { value: '-created_at', label: 'Newest First' },
  { value: '-progress_percentage', label: 'Closest to Goal' },
  { value: '-raised_amount', label: 'Most Raised' },
  { value: '-donor_count', label: 'Most Popular' },
  { value: 'deadline', label: 'Ending Soon' },
  { value: '-goal_amount', label: 'Highest Goal' },
]

function ActiveFilterTag({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
      <span>{label}</span>
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Remove ${label}`}
        className="rounded p-0.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-white"
      >
        <XMarkIcon className="h-3.5 w-3.5" />
      </button>
    </span>
  )
}

function SidebarFilters({
  params,
  categories,
  locationOptions,
  activeLocation,
  setParam,
  clearFilters,
  hasActiveFilters,
  onCreateCampaign,
  isAuthenticated,
}: {
  params: URLSearchParams
  categories: Category[]
  locationOptions: { value: string; label: string }[]
  activeLocation: string
  setParam: (key: string, value: string | null) => void
  clearFilters: () => void
  hasActiveFilters: boolean
  onCreateCampaign: () => void
  isAuthenticated: boolean
}) {
  const categoryOptions = useMemo(
    () => [
      { value: '', label: 'All Categories' },
      ...categories.map(cat => ({ value: cat.slug, label: cat.name })),
    ],
    [categories],
  )

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
        <h2 className="flex items-center gap-2 font-display text-sm font-bold uppercase tracking-wider text-slate-950 dark:text-white">
          <FunnelIcon className="h-4 w-4 text-primary" />
          <span>Refine Results</span>
        </h2>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={clearFilters}
            className="text-xs font-semibold text-primary transition-colors hover:text-primary-dark hover:underline"
          >
            Reset all
          </button>
        )}
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
          Sort By
        </label>
        <Select
          aria-label="Sort campaigns"
          options={sortOptions}
          value={params.get('ordering') || ''}
          onChange={e => setParam('ordering', e.target.value || null)}
        />
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
          Category
        </label>
        <Select
          aria-label="Filter by category"
          options={categoryOptions}
          value={params.get('category') || ''}
          onChange={e => setParam('category', e.target.value || null)}
        />
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
          Location
        </label>
        <Select
          aria-label="Filter by location"
          options={locationOptions}
          value={activeLocation}
          onChange={e => setParam('location', e.target.value || null)}
        />
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
          Funding Status
        </label>
        <Select
          aria-label="Filter by funding status"
          options={fundingStatusOptions}
          value={params.get('funding_status') || ''}
          onChange={e => setParam('funding_status', e.target.value || null)}
        />
      </div>

      <div>
        <span className="mb-2.5 block text-xs font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
          Verification &amp; Status
        </span>
        <div className="space-y-2">
          {[
            { key: 'verified', label: 'Verified Only', desc: 'ID & document reviewed', icon: CheckBadgeIcon },
            { key: 'emergency', label: 'Emergency', desc: 'Time-sensitive relief', icon: ExclamationTriangleIcon },
            { key: 'featured', label: 'Featured', desc: 'Highlighted causes', icon: SparklesIcon },
          ].map(item => {
            const active = params.get(item.key) === 'true'
            return (
              <label
                key={item.key}
                className={cn(
                  'flex cursor-pointer items-start gap-3 rounded-xl border px-3.5 py-2.5 text-sm transition-colors',
                  active
                    ? 'border-primary/40 bg-primary/5 text-slate-950 dark:bg-primary/10 dark:text-white'
                    : 'border-slate-200 text-slate-700 hover:border-slate-300 dark:border-slate-800 dark:text-slate-300 dark:hover:border-slate-700',
                )}
              >
                <input
                  type="checkbox"
                  checked={active}
                  onChange={() => setParam(item.key, active ? null : 'true')}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-primary focus:ring-primary"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 font-medium">
                    <item.icon className={cn('h-4 w-4 shrink-0', active ? 'text-primary' : 'text-slate-400')} />
                    <span>{item.label}</span>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{item.desc}</p>
                </div>
              </label>
            )
          })}
        </div>
      </div>

      <div className="border-t border-slate-100 pt-5 dark:border-slate-800">
        <div className="rounded-xl border border-slate-200/90 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-slate-900/90">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary">
            <ShieldCheckIcon className="h-4 w-4" />
            <span>0% Platform Fee</span>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            Need help raising funds for medical care, education, or community recovery?
          </p>
          {isAuthenticated ? (
            <button
              type="button"
              onClick={onCreateCampaign}
              className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-950 transition-colors hover:text-primary dark:text-white dark:hover:text-primary"
            >
              <span>Start a Campaign</span>
              <ArrowRightIcon className="h-3.5 w-3.5" />
            </button>
          ) : (
            <Link
              to="/register"
              className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-950 transition-colors hover:text-primary dark:text-white dark:hover:text-primary"
            >
              <span>Start a Campaign</span>
              <ArrowRightIcon className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>
      </div>
    </div>
  )
}

export default function SearchPage() {
  const openCreateModal = useOpenCreateCampaignFromHere()
  const { isAuthenticated } = useAuth()
  const [params, setParams] = useSearchParams()
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)

  const q = params.get('q') || ''
  const category = params.get('category') || ''
  const ordering = params.get('ordering') || ''
  const activeLocation = params.get('location') || params.get('city') || ''
  const fundingStatus = params.get('funding_status') || ''
  const verified = params.get('verified') === 'true'
  const emergency = params.get('emergency') === 'true'
  const featured = params.get('featured') === 'true'
  const page = Math.max(1, Number(params.get('page') || 1))

  const filters: CampaignFilters = { page, page_size: PAGE_SIZE }
  if (q) filters.search = q
  if (category) filters.category = category
  if (ordering) filters.ordering = ordering
  if (activeLocation) filters.location = activeLocation
  if (fundingStatus) filters.funding_status = fundingStatus
  if (emergency) filters.emergency = true
  if (featured) filters.featured = true
  if (verified) filters.verified = true

  const { data: campaigns, isLoading, isFetching } = useQuery({
    queryKey: ['search', filters],
    queryFn: () => getCampaigns(filters),
  })

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: getCategories,
    staleTime: 10 * 60 * 1000,
  })

  const { data: locations = [] } = useQuery<LocationOption[]>({
    queryKey: ['campaign-locations'],
    queryFn: getLocations,
    staleTime: 5 * 60 * 1000,
  })

  const { data: stats } = useQuery({
    queryKey: ['public-stats'],
    queryFn: getPublicStats,
    staleTime: 5 * 60 * 1000,
  })

  const locationOptions = useMemo(() => {
    const map = new Map<string, number>()
    for (const loc of locations) {
      map.set(loc.name, loc.count)
    }
    for (const fallback of DEFAULT_CITIES) {
      if (!map.has(fallback)) map.set(fallback, 0)
    }
    const items = [...map.entries()].map(([name, count]) => ({
      value: name,
      label: count > 0 ? `${name} (${count})` : name,
    }))
    return [{ value: '', label: 'All Locations' }, ...items]
  }, [locations])

  const totalCount = campaigns?.count ?? 0
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE))

  const setParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(params)
    if (key === 'location' || key === 'city') {
      next.delete('city')
      next.delete('location')
      if (value) next.set('location', value)
    } else if (value) {
      next.set(key, value)
    } else {
      next.delete(key)
    }
    if (key !== 'page') next.delete('page')
    setParams(next)
  }

  const clearAllFilters = (keepSearch = false) => {
    const next = new URLSearchParams()
    if (keepSearch && q) next.set('q', q)
    setParams(next)
  }

  const resetStatusFlags = () => {
    const next = new URLSearchParams(params)
    next.delete('verified')
    next.delete('emergency')
    next.delete('featured')
    next.delete('page')
    setParams(next)
  }

  const activeCategoryName = useMemo(() => {
    if (!category) return ''
    const match = categories.find(c => c.slug === category || String(c.id) === category)
    return match?.name || category
  }, [categories, category])

  const activeFilters = useMemo(() => {
    const tags: { key: string; label: string }[] = []
    if (q) tags.push({ key: 'q', label: `Search: "${q}"` })
    if (category) tags.push({ key: 'category', label: `Category: ${activeCategoryName}` })
    if (activeLocation) tags.push({ key: 'location', label: `Location: ${activeLocation}` })
    if (fundingStatus) {
      const stage = fundingStatusOptions.find(o => o.value === fundingStatus)
      if (stage) tags.push({ key: 'funding_status', label: `Funding: ${stage.label}` })
    }
    if (verified) tags.push({ key: 'verified', label: 'Verified Only' })
    if (emergency) tags.push({ key: 'emergency', label: 'Emergency' })
    if (featured) tags.push({ key: 'featured', label: 'Featured' })
    if (ordering) {
      const sort = sortOptions.find(o => o.value === ordering)
      if (sort) tags.push({ key: 'ordering', label: `Sort: ${sort.label}` })
    }
    return tags
  }, [q, category, activeCategoryName, activeLocation, fundingStatus, verified, emergency, featured, ordering])

  const hasActiveFilters = activeFilters.length > 0

  const startIndex = totalCount === 0 ? 0 : (page - 1) * PAGE_SIZE + 1
  const endIndex = Math.min(page * PAGE_SIZE, totalCount)

  return (
    <>
      <SEOHead
        title={activeCategoryName ? `${activeCategoryName} Campaigns` : 'Browse Campaigns'}
        description="Discover and filter document-verified medical, education, emergency, and community crowdfunding campaigns across East Africa by category, location, and funding status."
      />

      {/* 1. Editorial Campaigns Header Band */}
      <section className="border-b border-slate-200/80 bg-[#fafaf9] dark:border-slate-800/80 dark:bg-[#090d16]">
        <div className="mx-auto max-w-7xl px-4 pt-8 pb-8 sm:px-6 sm:pt-12 sm:pb-10 lg:px-8 lg:pt-14 safe-x">
          {/* Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            className="mb-6 flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400"
          >
            <Link
              to="/"
              className="inline-flex items-center gap-1 transition-colors hover:text-slate-950 dark:hover:text-white"
            >
              <HomeIcon className="h-4 w-4" />
              <span>Home</span>
            </Link>
            <ChevronRightIcon className="h-3.5 w-3.5 opacity-60" />
            <span className="font-medium text-slate-950 dark:text-white">Campaigns</span>
          </nav>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end lg:gap-12">
            <div className="lg:col-span-7">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary sm:text-sm">
                Explore Fundraisers · East Africa
              </p>
              <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-slate-950 dark:text-white sm:text-5xl lg:leading-[1.08]">
                {activeCategoryName ? `${activeCategoryName} Campaigns` : 'Verified Community Campaigns'}
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg">
                Filter verified medical, education, orphan care, and relief campaigns by category, location, and live funding stage.
              </p>

              {/* Search Bar */}
              <div className="mt-6 max-w-2xl">
                <SearchBar defaultValue={q} syncUrl />
              </div>
            </div>

            {/* Compact Live Platform Metrics */}
            <div className="lg:col-span-5">
              <div className="grid grid-cols-3 divide-x divide-slate-200 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-sm dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900/80 sm:p-5">
                <div className="min-w-0 pr-2.5 sm:pr-4">
                  <div className="truncate font-display text-base font-extrabold tracking-tight text-slate-950 tabular-nums dark:text-white sm:text-2xl">
                    {stats ? (
                      <>
                        <span className="sm:hidden">{formatCompactStat(stats.total_raised, 'currency')}</span>
                        <span className="hidden sm:inline">{formatCurrency(stats.total_raised)}</span>
                      </>
                    ) : '—'}
                  </div>
                  <div className="mt-0.5 truncate text-[11px] font-medium text-slate-500 dark:text-slate-400 sm:mt-1 sm:text-xs">
                    Total Raised
                  </div>
                </div>
                <div className="min-w-0 px-2.5 sm:px-4">
                  <div className="truncate font-display text-base font-extrabold tracking-tight text-slate-950 tabular-nums dark:text-white sm:text-2xl">
                    {stats ? formatCompactStat(stats.total_campaigns) : '—'}
                  </div>
                  <div className="mt-0.5 truncate text-[11px] font-medium text-slate-500 dark:text-slate-400 sm:mt-1 sm:text-xs">
                    Active Causes
                  </div>
                </div>
                <div className="min-w-0 pl-2.5 sm:pl-4">
                  <div className="truncate font-display text-base font-extrabold tracking-tight text-slate-950 tabular-nums dark:text-white sm:text-2xl">
                    {stats ? formatCompactStat(stats.total_donors) : '—'}
                  </div>
                  <div className="mt-0.5 truncate text-[11px] font-medium text-slate-500 dark:text-slate-400 sm:mt-1 sm:text-xs">
                    Supporters
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Category Navigation Strip */}
          {categories.length > 0 && (
            <div className="mt-8 border-t border-slate-200/80 pt-5 dark:border-slate-800/80">
              <div
                role="tablist"
                aria-label="Filter campaigns by category"
                className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={!category}
                  onClick={() => setParam('category', null)}
                  className={cn(
                    'shrink-0 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all sm:text-sm',
                    !category
                      ? 'border-slate-950 bg-slate-950 text-white dark:border-primary dark:bg-primary dark:text-white'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:text-slate-950 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-slate-700 dark:hover:text-white',
                  )}
                >
                  All Causes
                </button>
                {categories.map(cat => {
                  const isSelected = category === cat.slug || category === String(cat.id)
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      onClick={() => setParam('category', isSelected ? null : cat.slug)}
                      className={cn(
                        'inline-flex shrink-0 items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all sm:text-sm',
                        isSelected
                          ? 'border-slate-950 bg-slate-950 text-white dark:border-primary dark:bg-primary dark:text-white'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:text-slate-950 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-slate-700 dark:hover:text-white',
                      )}
                    >
                      <span>{cat.name}</span>
                      {typeof cat.campaign_count === 'number' && cat.campaign_count > 0 && (
                        <span
                          className={cn(
                            'text-[11px] font-bold tabular-nums',
                            isSelected ? 'text-white/80' : 'text-slate-400 dark:text-slate-500',
                          )}
                        >
                          {cat.campaign_count}
                        </span>
                      )}
                    </button>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 2. Filter Sidebar & Results Workspace */}
      <section className="py-8 sm:py-10 lg:py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 safe-x">
          <div className="grid gap-8 lg:grid-cols-12">
            {/* Desktop Sticky Sidebar */}
            <aside className="hidden lg:col-span-3 lg:block">
              <div className="sticky top-24 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900/70">
                <SidebarFilters
                  params={params}
                  categories={categories}
                  locationOptions={locationOptions}
                  activeLocation={activeLocation}
                  setParam={setParam}
                  clearFilters={() => clearAllFilters(false)}
                  hasActiveFilters={hasActiveFilters}
                  onCreateCampaign={openCreateModal}
                  isAuthenticated={isAuthenticated}
                />
              </div>
            </aside>

            {/* Results Column */}
            <div className="lg:col-span-9">
              {/* Results Toolbar */}
              <div className="mb-6 flex flex-col gap-4 border-b border-slate-200/80 pb-5 dark:border-slate-800/80">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      {isLoading ? (
                        'Loading campaigns...'
                      ) : totalCount === 0 ? (
                        <>No campaigns match the current filters</>
                      ) : (
                        <>
                          Showing{' '}
                          <span className="font-semibold text-slate-950 tabular-nums dark:text-white">
                            {startIndex}–{endIndex}
                          </span>{' '}
                          of{' '}
                          <span className="font-semibold text-slate-950 tabular-nums dark:text-white">
                            {totalCount}
                          </span>{' '}
                          campaign{totalCount !== 1 ? 's' : ''}
                          {q && (
                            <>
                              {' '}
                              for &ldquo;<span className="font-semibold text-primary">{q}</span>&rdquo;
                            </>
                          )}
                        </>
                      )}
                    </p>
                  </div>

                  {/* Quick Status Segmented Control + Mobile Filters Trigger */}
                  <div className="flex w-full items-center justify-between gap-2 sm:w-auto sm:justify-end sm:gap-2.5">
                    <div
                      role="group"
                      aria-label="Quick status filters"
                      className="flex min-w-0 flex-1 items-center overflow-x-auto no-scrollbar rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-slate-900 sm:flex-initial"
                    >
                      <button
                        type="button"
                        onClick={resetStatusFlags}
                        className={cn(
                          'min-h-9 shrink-0 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors',
                          !verified && !emergency && !featured
                            ? 'bg-slate-950 text-white dark:bg-primary dark:text-white'
                            : 'text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white',
                        )}
                      >
                        All
                      </button>
                      <button
                        type="button"
                        onClick={() => setParam('verified', verified ? null : 'true')}
                        className={cn(
                          'inline-flex min-h-9 shrink-0 whitespace-nowrap items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors',
                          verified
                            ? 'bg-slate-950 text-white dark:bg-primary dark:text-white'
                            : 'text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white',
                        )}
                      >
                        <CheckBadgeIcon className="h-3.5 w-3.5" />
                        <span>Verified</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setParam('emergency', emergency ? null : 'true')}
                        className={cn(
                          'inline-flex min-h-9 shrink-0 whitespace-nowrap items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors',
                          emergency
                            ? 'bg-rose-600 text-white'
                            : 'text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white',
                        )}
                      >
                        <ExclamationTriangleIcon className="h-3.5 w-3.5" />
                        <span>Emergency</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setParam('featured', featured ? null : 'true')}
                        className={cn(
                          'inline-flex min-h-9 shrink-0 whitespace-nowrap items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors',
                          featured
                            ? 'bg-slate-950 text-white dark:bg-primary dark:text-white'
                            : 'text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white',
                        )}
                      >
                        <SparklesIcon className="h-3.5 w-3.5" />
                        <span>Featured</span>
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => setMobileFiltersOpen(true)}
                      className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:border-primary hover:text-primary lg:hidden dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
                    >
                      <AdjustmentsHorizontalIcon className="h-4 w-4" />
                      <span>Filters</span>
                      {hasActiveFilters && (
                        <span className="flex h-4 min-w-[1rem] items-center justify-center rounded bg-primary px-1 text-[10px] font-bold text-white tabular-nums">
                          {activeFilters.length}
                        </span>
                      )}
                    </button>
                  </div>
                </div>

                {/* Inline Quick Select Controls (Location, Funding Stage, Sort) for fast scanning */}
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  <div className="relative">
                    <MapPinIcon className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <select
                      aria-label="Filter by location"
                      value={activeLocation}
                      onChange={e => setParam('location', e.target.value || null)}
                      className="h-11 w-full rounded-xl border border-slate-200 bg-white pr-3 pl-9 text-base font-medium text-slate-800 transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 sm:h-10 sm:text-sm"
                    >
                      {locationOptions.map(opt => (
                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <select
                      aria-label="Filter by funding status"
                      value={fundingStatus}
                      onChange={e => setParam('funding_status', e.target.value || null)}
                      className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-base font-medium text-slate-800 transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 sm:h-10 sm:text-sm"
                    >
                      {fundingStatusOptions.map(opt => (
                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <select
                      aria-label="Sort campaigns"
                      value={ordering}
                      onChange={e => setParam('ordering', e.target.value || null)}
                      className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-base font-medium text-slate-800 transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 sm:h-10 sm:text-sm"
                    >
                      {sortOptions.map(opt => (
                        <option key={opt.value} value={opt.value}>Sort: {opt.label}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Active Filter Removal Strip */}
                {hasActiveFilters && (
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      Active filters:
                    </span>
                    {activeFilters.map(tag => (
                      <ActiveFilterTag
                        key={tag.key}
                        label={tag.label}
                        onRemove={() => setParam(tag.key, null)}
                      />
                    ))}
                    <button
                      type="button"
                      onClick={() => clearAllFilters(false)}
                      className="ml-1 text-xs font-semibold text-primary transition-colors hover:text-primary-dark hover:underline"
                    >
                      Clear all
                    </button>
                  </div>
                )}
              </div>

              {/* Campaign Cards Grid */}
              <div className={cn(isFetching && !isLoading && 'opacity-60 transition-opacity')}>
                <CampaignGrid
                  campaigns={campaigns?.results ?? []}
                  isLoading={isLoading}
                  emptyTitle={q ? `No campaigns found for "${q}"` : 'No campaigns match your filters'}
                  emptyDescription="Try adjusting your category, location, funding status, or keywords to browse more active causes."
                  emptyAction={
                    <div className="flex flex-wrap justify-center gap-3">
                      <Button variant="outline" onClick={() => clearAllFilters(false)}>
                        Reset All Filters
                      </Button>
                      {isAuthenticated ? (
                        <Button onClick={openCreateModal}>Start a Campaign</Button>
                      ) : (
                        <Link to="/register">
                          <Button>Start a Campaign</Button>
                        </Link>
                      )}
                    </div>
                  }
                />
              </div>

              {/* Pagination */}
              <div className="mt-8">
                <Pagination
                  page={page}
                  totalPages={totalPages}
                  onPageChange={p => setParam('page', String(p))}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Closing Campaign Launch CTA */}
      <section className="pb-14 sm:pb-16 lg:pb-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 safe-x">
          <div className="relative overflow-hidden rounded-3xl bg-slate-950 p-8 text-white sm:p-10 lg:p-12 dark:border dark:border-slate-800">
            <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary-light">
                  Raise Funds With Confidence
                </p>
                <h2 className="mt-2 font-display text-2xl font-bold tracking-tight sm:text-3xl">
                  Have a verified medical, school, or community need?
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
                  Launch a campaign in minutes with 0% platform fee, ZAAD &amp; eDahab mobile money, card support, and clear donor receipts.
                </p>
              </div>
              <div className="flex shrink-0 flex-col gap-3 sm:flex-row sm:items-center">
                {isAuthenticated ? (
                  <Button size="lg" onClick={openCreateModal} className="w-full whitespace-nowrap sm:w-auto">
                    <span>Start a Campaign</span>
                    <ArrowRightIcon className="h-4 w-4" />
                  </Button>
                ) : (
                  <Link to="/register" className="w-full sm:w-auto">
                    <Button size="lg" className="w-full whitespace-nowrap sm:w-auto">
                      <span>Start a Campaign</span>
                      <ArrowRightIcon className="h-4 w-4" />
                    </Button>
                  </Link>
                )}
                <Link to="/help" className="w-full sm:w-auto">
                  <Button
                    size="lg"
                    variant="outline"
                    className="w-full border-slate-700 bg-transparent text-white hover:border-slate-500 hover:bg-slate-900 whitespace-nowrap sm:w-auto"
                  >
                    Help Center
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Mobile Filters Drawer */}
      {mobileFiltersOpen && (
        <>
          <div
            className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-sm lg:hidden"
            onClick={() => setMobileFiltersOpen(false)}
            aria-hidden
          />
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'tween', duration: 0.2 }}
            className="fixed inset-y-0 right-0 z-50 flex w-full max-w-sm flex-col bg-white shadow-2xl lg:hidden dark:bg-slate-950 safe-top"
          >
            <div className="flex shrink-0 items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-800">
              <h2 className="font-display text-lg font-bold text-slate-950 dark:text-white">
                Campaign Filters
              </h2>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
                aria-label="Close filters"
              >
                <XMarkIcon className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              <SidebarFilters
                params={params}
                categories={categories}
                locationOptions={locationOptions}
                activeLocation={activeLocation}
                setParam={setParam}
                clearFilters={() => {
                  clearAllFilters(false)
                  setMobileFiltersOpen(false)
                }}
                hasActiveFilters={hasActiveFilters}
                onCreateCampaign={() => {
                  setMobileFiltersOpen(false)
                  openCreateModal()
                }}
                isAuthenticated={isAuthenticated}
              />
            </div>

            <div className="flex shrink-0 items-center gap-2.5 border-t border-slate-100 bg-white px-5 py-3.5 pb-[max(0.875rem,env(safe-area-inset-bottom))] dark:border-slate-800 dark:bg-slate-950">
              {hasActiveFilters && (
                <Button
                  variant="outline"
                  className="min-h-11 shrink-0"
                  onClick={() => clearAllFilters(false)}
                >
                  Reset
                </Button>
              )}
              <Button fullWidth className="min-h-11" onClick={() => setMobileFiltersOpen(false)}>
                Show {totalCount} Result{totalCount !== 1 ? 's' : ''}
              </Button>
            </div>
          </motion.div>
        </>
      )}
    </>
  )
}
