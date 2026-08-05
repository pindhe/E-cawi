import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { motion } from 'framer-motion'
import {
  AdjustmentsHorizontalIcon, XMarkIcon, FunnelIcon,
  CheckBadgeIcon, ExclamationTriangleIcon, SparklesIcon,
  MagnifyingGlassIcon,
} from '@heroicons/react/24/outline'
import SEOHead from '@/components/layout/SEOHead'
import CampaignGrid from '@/components/campaigns/CampaignGrid'
import SearchBar from '@/components/campaigns/SearchBar'
import Select from '@/components/ui/Select'
import Button from '@/components/ui/Button'
import Pagination from '@/components/ui/Pagination'
import { getCampaigns, getCategories } from '@/services/campaignService'
import { cn, getCategoryColor } from '@/lib/utils'
import { useCreateCampaignModal } from '@/contexts/CreateCampaignModalContext'
import { useAuth } from '@/contexts/AuthContext'
import { COMMUNITY_BG_PRIMARY } from '@/assets/communityImages'
import type { CampaignFilters, Category } from '@/types'

const PAGE_SIZE = 9

const cities = [
  { value: '', label: 'All Cities' },
  { value: 'Hargeisa', label: 'Hargeisa' },
  { value: 'Burao', label: 'Burao' },
  { value: 'Berbera', label: 'Berbera' },
  { value: 'Borama', label: 'Borama' },
  { value: 'Gabiley', label: 'Gabiley' },
  { value: 'Erigavo', label: 'Erigavo' },
]

const sortOptions = [
  { value: '', label: 'Recommended' },
  { value: '-created_at', label: 'Newest First' },
  { value: '-donor_count', label: 'Most Popular' },
  { value: '-raised_amount', label: 'Most Raised' },
]

const categoryIcons: Record<string, string> = {
  medical: '🏥', education: '📚', emergency: '🚨', family: '👨‍👩‍👧',
  mosque: '🕌', business: '💼', orphan: '👶', community: '🤝',
}

function FilterChip({
  label,
  active,
  onClick,
  icon: Icon,
}: {
  label: string
  active: boolean
  onClick: () => void
  icon?: React.ComponentType<{ className?: string }>
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium transition-all',
        active
          ? 'bg-primary text-white shadow-md shadow-primary/20'
          : 'border border-gray-200 bg-white text-gray-600 hover:border-primary hover:text-primary dark:border-gray-700 dark:bg-gray-900 dark:text-gray-400',
      )}
    >
      {Icon && <Icon className="h-4 w-4" />}
      {label}
    </button>
  )
}

function ActiveFilterTag({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
      {label}
      <button type="button" onClick={onRemove} aria-label={`Remove ${label}`} className="rounded-full p-0.5 hover:bg-primary/20">
        <XMarkIcon className="h-3.5 w-3.5" />
      </button>
    </span>
  )
}

function SidebarFilters({
  params,
  setParam,
  clearFilters,
  categories,
  hasActiveFilters,
}: {
  params: URLSearchParams
  setParam: (key: string, value: string | null) => void
  clearFilters: () => void
  categories: Category[]
  hasActiveFilters: boolean
}) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 font-bold text-gray-900 dark:text-white">
          <FunnelIcon className="h-5 w-5 text-primary" />
          Filters
        </h2>
        {hasActiveFilters && (
          <button type="button" onClick={clearFilters} className="text-xs font-semibold text-primary hover:underline">
            Clear all
          </button>
        )}
      </div>

      <div>
        <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-gray-500">Sort By</label>
        <Select
          options={sortOptions}
          value={params.get('ordering') || ''}
          onChange={e => setParam('ordering', e.target.value || null)}
        />
      </div>

      <div>
        <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-gray-500">City</label>
        <Select
          options={cities}
          value={params.get('city') || ''}
          onChange={e => setParam('city', e.target.value || null)}
        />
      </div>

      <div>
        <label className="mb-3 block text-xs font-semibold uppercase tracking-wider text-gray-500">Campaign Type</label>
        <div className="space-y-2">
          {[
            { key: 'verified', label: 'Verified Only', icon: CheckBadgeIcon },
            { key: 'emergency', label: 'Emergency', icon: ExclamationTriangleIcon },
            { key: 'featured', label: 'Featured', icon: SparklesIcon },
          ].map(item => {
            const active = params.get(item.key) === 'true'
            return (
              <label
                key={item.key}
                className={cn(
                  'flex cursor-pointer items-center gap-3 rounded-xl border px-3 py-2.5 text-sm transition',
                  active
                    ? 'border-primary bg-primary/5 text-primary'
                    : 'border-gray-200 hover:border-gray-300 dark:border-gray-700 dark:hover:border-gray-600',
                )}
              >
                <input
                  type="checkbox"
                  checked={active}
                  onChange={() => setParam(item.key, active ? null : 'true')}
                  className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                />
                <item.icon className="h-4 w-4" />
                {item.label}
              </label>
            )
          })}
        </div>
      </div>

      <div>
        <label className="mb-3 block text-xs font-semibold uppercase tracking-wider text-gray-500">Category</label>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setParam('category', null)}
            className={cn(
              'rounded-full px-3 py-1.5 text-xs font-semibold transition',
              !params.get('category')
                ? 'bg-primary text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-400',
            )}
          >
            All
          </button>
          {categories.map(cat => {
            const active = params.get('category') === cat.slug
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setParam('category', active ? null : cat.slug)}
                className={cn(
                  'rounded-full px-3 py-1.5 text-xs font-semibold transition',
                  active
                    ? 'bg-primary text-white'
                    : `${getCategoryColor(cat.slug)} hover:opacity-80`,
                )}
              >
                {cat.name}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export default function SearchPage() {
  const { t } = useTranslation()
  const { openCreateModal } = useCreateCampaignModal()
  const { isAuthenticated } = useAuth()
  const [params, setParams] = useSearchParams()
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)

  const q = params.get('q') || ''
  const category = params.get('category') || ''
  const ordering = params.get('ordering') || ''
  const city = params.get('city') || ''
  const page = Math.max(1, Number(params.get('page') || 1))

  const filters: CampaignFilters = { page, page_size: PAGE_SIZE }
  if (q) filters.search = q
  if (category) filters.category = category
  if (ordering) filters.ordering = ordering
  if (city) filters.city = city
  if (params.get('emergency') === 'true') filters.emergency = true
  if (params.get('featured') === 'true') filters.featured = true
  if (params.get('verified') === 'true') filters.verified = true

  const { data: campaigns, isLoading, isFetching } = useQuery({
    queryKey: ['search', filters],
    queryFn: () => getCampaigns(filters),
  })

  const { data: categories = [] } = useQuery({ queryKey: ['categories'], queryFn: getCategories })

  const totalCount = campaigns?.count ?? 0
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE))

  const setParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    if (key !== 'page') next.delete('page')
    setParams(next)
  }

  const clearFilters = () => {
    const next = new URLSearchParams()
    if (q) next.set('q', q)
    setParams(next)
  }

  const activeFilters = useMemo(() => {
    const tags: { key: string; label: string }[] = []
    if (category) {
      const cat = categories.find(c => c.slug === category)
      tags.push({ key: 'category', label: cat?.name ?? category })
    }
    if (city) tags.push({ key: 'city', label: city })
    if (params.get('verified') === 'true') tags.push({ key: 'verified', label: 'Verified' })
    if (params.get('emergency') === 'true') tags.push({ key: 'emergency', label: 'Emergency' })
    if (params.get('featured') === 'true') tags.push({ key: 'featured', label: 'Featured' })
    if (ordering) {
      const sort = sortOptions.find(o => o.value === ordering)
      if (sort) tags.push({ key: 'ordering', label: sort.label })
    }
    return tags
  }, [category, city, ordering, params, categories])

  const hasActiveFilters = activeFilters.length > 0

  return (
    <>
      <SEOHead
        title="Browse Campaigns"
        description="Search and filter crowdfunding campaigns across East Africa — medical, education, emergency, and more."
      />

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-gray-200 dark:border-gray-800">
        <img
          src={COMMUNITY_BG_PRIMARY}
          alt=""
          className="absolute inset-0 h-full w-full object-cover object-center"
          aria-hidden
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/65 to-black/50" />
        <div className="absolute inset-0 bg-primary/10 mix-blend-multiply" />
        <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-14">
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
            <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
              {t('nav.campaigns')}
            </h1>
            <p className="mt-3 max-w-2xl text-white/85">
              Discover verified campaigns across East Africa. Filter by category, city, or cause type.
            </p>
            <div className="mt-8 max-w-2xl [&_input]:border-white/30 [&_input]:bg-white/95 [&_input]:text-gray-900">
              <SearchBar defaultValue={q} syncUrl />
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              <FilterChip
                label="All"
                active={!params.get('verified') && !params.get('emergency') && !params.get('featured')}
                onClick={() => {
                  const next = new URLSearchParams(params)
                  next.delete('verified')
                  next.delete('emergency')
                  next.delete('featured')
                  next.delete('page')
                  setParams(next)
                }}
              />
              <FilterChip
                label="Verified"
                icon={CheckBadgeIcon}
                active={params.get('verified') === 'true'}
                onClick={() => setParam('verified', params.get('verified') === 'true' ? null : 'true')}
              />
              <FilterChip
                label="Emergency"
                icon={ExclamationTriangleIcon}
                active={params.get('emergency') === 'true'}
                onClick={() => setParam('emergency', params.get('emergency') === 'true' ? null : 'true')}
              />
              <FilterChip
                label="Featured"
                icon={SparklesIcon}
                active={params.get('featured') === 'true'}
                onClick={() => setParam('featured', params.get('featured') === 'true' ? null : 'true')}
              />
            </div>
          </motion.div>
        </div>
        <div className="h-1 bg-gradient-to-r from-primary via-brand-heart to-secondary" aria-hidden />
      </section>

      {/* Categories strip */}
      {categories.length > 0 && (
        <div className="border-b border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-950">
          <div className="mx-auto max-w-7xl overflow-x-auto px-4 py-4 sm:px-6 lg:px-8">
            <div className="flex min-w-max gap-2">
              <button
                type="button"
                onClick={() => setParam('category', null)}
                className={cn(
                  'flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition',
                  !category
                    ? 'bg-primary text-white shadow-md shadow-primary/20'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-400',
                )}
              >
                All Categories
              </button>
              {categories.map(cat => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setParam('category', category === cat.slug ? null : cat.slug)}
                  className={cn(
                    'flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition whitespace-nowrap',
                    category === cat.slug
                      ? 'bg-primary text-white shadow-md shadow-primary/20'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-400',
                  )}
                >
                  <span>{categoryIcons[cat.slug] || '📋'}</span>
                  {cat.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <div className="grid gap-8 lg:grid-cols-4">
          {/* Desktop sidebar */}
          <aside className="hidden lg:block">
            <div className="sticky top-24 rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900/50">
              <SidebarFilters
                params={params}
                setParam={setParam}
                clearFilters={clearFilters}
                categories={categories}
                hasActiveFilters={hasActiveFilters}
              />
            </div>
          </aside>

          {/* Results */}
          <div className="lg:col-span-3">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-sm text-gray-500">
                  {isLoading ? 'Searching...' : (
                    <>
                      <span className="font-semibold text-gray-900 dark:text-white">{totalCount}</span>
                      {' '}campaign{totalCount !== 1 ? 's' : ''} found
                      {q && <> for &ldquo;<span className="text-primary">{q}</span>&rdquo;</>}
                    </>
                  )}
                </p>
                {activeFilters.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {activeFilters.map(tag => (
                      <ActiveFilterTag
                        key={tag.key}
                        label={tag.label}
                        onRemove={() => setParam(tag.key, null)}
                      />
                    ))}
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(true)}
                  className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:border-primary hover:text-primary lg:hidden dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300"
                >
                  <AdjustmentsHorizontalIcon className="h-4 w-4" />
                  Filters
                  {hasActiveFilters && (
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-white">
                      {activeFilters.length}
                    </span>
                  )}
                </button>
                <div className="hidden w-44 sm:block lg:hidden">
                  <Select
                    options={sortOptions}
                    value={ordering}
                    onChange={e => setParam('ordering', e.target.value || null)}
                  />
                </div>
              </div>
            </div>

            <div className={cn(isFetching && !isLoading && 'opacity-60 transition-opacity')}>
              <CampaignGrid
                campaigns={campaigns?.results ?? []}
                isLoading={isLoading}
                emptyTitle={q ? `No results for "${q}"` : 'No campaigns match your filters'}
                emptyDescription="Try removing some filters, searching different keywords, or browse all campaigns."
                emptyAction={
                  <div className="flex flex-wrap justify-center gap-3">
                    <Button variant="outline" onClick={clearFilters}>Clear Filters</Button>
                    {isAuthenticated && (
                      <Button onClick={openCreateModal}>Start a Campaign</Button>
                    )}
                  </div>
                }
              />
            </div>

            <Pagination
              page={page}
              totalPages={totalPages}
              onPageChange={p => setParam('page', String(p))}
            />
          </div>
        </div>
      </div>

      {/* Mobile filters drawer */}
      {mobileFiltersOpen && (
        <>
          <div
            className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm lg:hidden"
            onClick={() => setMobileFiltersOpen(false)}
            aria-hidden
          />
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            className="fixed inset-y-0 right-0 z-50 w-full max-w-sm overflow-y-auto bg-white p-6 shadow-2xl lg:hidden dark:bg-gray-950"
          >
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-lg font-bold">Filters</h2>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="rounded-xl p-2 hover:bg-gray-100 dark:hover:bg-gray-800"
                aria-label="Close filters"
              >
                <XMarkIcon className="h-5 w-5" />
              </button>
            </div>
            <SidebarFilters
              params={params}
              setParam={(key, value) => {
                setParam(key, value)
              }}
              clearFilters={() => {
                clearFilters()
                setMobileFiltersOpen(false)
              }}
              categories={categories}
              hasActiveFilters={hasActiveFilters}
            />
            <Button fullWidth className="mt-8" onClick={() => setMobileFiltersOpen(false)}>
              Show {totalCount} Results
            </Button>
          </motion.div>
        </>
      )}

      {/* Bottom CTA when few results */}
      {!isLoading && totalCount > 0 && totalCount < 3 && (
        <div className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-primary/20 bg-primary/5 p-6 text-center sm:p-8">
            <MagnifyingGlassIcon className="mx-auto h-8 w-8 text-primary" />
            <h3 className="mt-3 font-bold">Can&apos;t find what you&apos;re looking for?</h3>
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
              Start your own campaign or check back soon — new causes are added every week.
            </p>
            {isAuthenticated && (
              <Button className="mt-4" onClick={openCreateModal}>Start a Campaign</Button>
            )}
          </div>
        </div>
      )}
    </>
  )
}
