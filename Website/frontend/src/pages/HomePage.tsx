import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import {
  ArrowRightIcon,
  BanknotesIcon,
  CheckBadgeIcon,
  ClockIcon,
  DevicePhoneMobileIcon,
  DocumentCheckIcon,
  ExclamationTriangleIcon,
  GlobeAltIcon,
  MapPinIcon,
  ShieldCheckIcon,
  UserGroupIcon,
} from '@heroicons/react/24/outline'
import SEOHead from '@/components/layout/SEOHead'
import HeroSection from '@/components/home/HeroSection'
import ImpactCounterSection from '@/components/home/ImpactCounterSection'
import CampaignGrid from '@/components/campaigns/CampaignGrid'
import ProgressBar from '@/components/ui/ProgressBar'
import Button from '@/components/ui/Button'
import { getCampaigns, getCategories, getLocations } from '@/services/campaignService'
import { useOpenCreateCampaignFromHere } from '@/hooks/useOpenCreateCampaignFromHere'
import { useAuth } from '@/contexts/AuthContext'
import { cn, formatCurrency, getCampaignHeroImage } from '@/lib/utils'
import { HERO_EDUCATION_IMAGE } from '@/assets/communityImages'
import type { Campaign } from '@/types'

const HOW_IT_WORKS_STEPS = [
  {
    number: '01',
    title: 'Submit & Verify Your Cause',
    description:
      'Share your story, target amount, and supporting hospital or community documents. Our team reviews every campaign before publishing.',
  },
  {
    number: '02',
    title: 'Share With Community & Diaspora',
    description:
      'Send your campaign link across WhatsApp, family networks, and community groups locally and abroad.',
  },
  {
    number: '03',
    title: 'Receive Donations Directly',
    description:
      'Supporters give securely via ZAAD, eDahab, international cards, or bank transfer with transparent live progress.',
  },
]

const PAYMENT_RAILS = [
  {
    name: 'ZAAD Service',
    region: 'Instant mobile wallet',
    detail: 'Direct USD and SLSH mobile transfers with real-time confirmation.',
    icon: DevicePhoneMobileIcon,
  },
  {
    name: 'eDahab Wallet',
    region: 'Fast mobile giving',
    detail: 'Seamless wallet checkout with PIN verification and instant receipts.',
    icon: DevicePhoneMobileIcon,
  },
  {
    name: 'Visa & Mastercard',
    region: 'Diaspora & global cards',
    detail: 'Encrypted international card payments powered by Stripe.',
    icon: GlobeAltIcon,
  },
  {
    name: 'Bank Transfer',
    region: 'Institutional & major gifts',
    detail: 'Direct bank deposit support with trackable reference receipts.',
    icon: BanknotesIcon,
  },
]

function UrgentCampaignCard({ campaign }: { campaign: Campaign }) {
  const { t } = useTranslation()

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition-shadow duration-300 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900 sm:flex-row">
      <Link
        to={`/campaigns/${campaign.slug}`}
        className="relative aspect-[16/10] w-full shrink-0 overflow-hidden bg-slate-100 dark:bg-slate-800 sm:aspect-auto sm:w-52 lg:w-60"
      >
        <img
          src={getCampaignHeroImage(campaign)}
          alt={campaign.title}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
      </Link>

      <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
        <div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1 font-semibold text-primary">
              <ExclamationTriangleIcon className="h-3.5 w-3.5" />
              <span>{t('campaign.emergency')}</span>
            </span>
            {campaign.is_verified && (
              <>
                <span aria-hidden>·</span>
                <span className="inline-flex items-center gap-1 text-secondary">
                  <CheckBadgeIcon className="h-3.5 w-3.5" />
                  <span>{t('campaign.verified')}</span>
                </span>
              </>
            )}
            <span aria-hidden>·</span>
            <span className="inline-flex items-center gap-1">
              <MapPinIcon className="h-3.5 w-3.5" />
              <span>{campaign.city || campaign.location}</span>
            </span>
          </div>

          <Link to={`/campaigns/${campaign.slug}`}>
            <h3 className="mt-2 font-display text-lg font-bold text-slate-950 transition-colors group-hover:text-primary dark:text-white line-clamp-2">
              {campaign.title}
            </h3>
          </Link>

          <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300 line-clamp-2">
            {campaign.description}
          </p>
        </div>

        <div className="mt-4 space-y-3">
          <ProgressBar value={campaign.progress_percentage} />

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs tabular-nums sm:text-sm">
            <div className="text-slate-600 dark:text-slate-300">
              <span className="font-bold text-slate-950 dark:text-white">
                {formatCurrency(campaign.raised_amount)}
              </span>{' '}
              of {formatCurrency(campaign.goal_amount)}
            </div>
            <div className="flex items-center gap-3 text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1">
                <UserGroupIcon className="h-3.5 w-3.5" />
                {campaign.donor_count}
              </span>
              <span className="inline-flex items-center gap-1">
                <ClockIcon className="h-3.5 w-3.5" />
                {campaign.days_left}d left
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 pt-1">
            <Link to={`/campaigns/${campaign.slug}/donate`} className="flex-1 sm:flex-initial">
              <Button size="sm" fullWidth className="min-h-11 sm:min-h-10 sm:w-auto sm:min-w-[130px]">
                {t('campaign.donate')}
              </Button>
            </Link>
            <Link
              to={`/campaigns/${campaign.slug}`}
              className="inline-flex min-h-11 items-center px-2 text-sm font-medium text-slate-600 transition-colors hover:text-primary dark:text-slate-300 dark:hover:text-primary sm:min-h-10"
            >
              Read story
            </Link>
          </div>
        </div>
      </div>
    </article>
  )
}

export default function HomePage() {
  const { t } = useTranslation()
  const { isAuthenticated } = useAuth()
  const openCreateModal = useOpenCreateCampaignFromHere()
  const [selectedCategory, setSelectedCategory] = useState<string>('')
  const [selectedLocation, setSelectedLocation] = useState<string>('')
  const [selectedFundingStatus, setSelectedFundingStatus] = useState<string>('')
  const [selectedOrdering, setSelectedOrdering] = useState<string>('-created_at')

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: getCategories,
    staleTime: 10 * 60 * 1000,
  })

  const { data: locations = [] } = useQuery({
    queryKey: ['campaign-locations'],
    queryFn: getLocations,
    staleTime: 5 * 60 * 1000,
  })

  const { data: campaignsData, isLoading: campaignsLoading } = useQuery({
    queryKey: ['home-campaigns', selectedCategory, selectedLocation, selectedFundingStatus, selectedOrdering],
    queryFn: () =>
      getCampaigns({
        category: selectedCategory || undefined,
        location: selectedLocation || undefined,
        funding_status: selectedFundingStatus || undefined,
        ordering: selectedOrdering || '-created_at',
        page_size: 6,
      }),
  })

  const viewAllParams = new URLSearchParams()
  if (selectedCategory) viewAllParams.set('category', selectedCategory)
  if (selectedLocation) viewAllParams.set('location', selectedLocation)
  if (selectedFundingStatus) viewAllParams.set('funding_status', selectedFundingStatus)
  if (selectedOrdering && selectedOrdering !== '-created_at') viewAllParams.set('ordering', selectedOrdering)
  const viewAllHref = viewAllParams.toString() ? `/search?${viewAllParams.toString()}` : '/search'

  const { data: emergencyData } = useQuery({
    queryKey: ['home-emergency-campaigns'],
    queryFn: () => getCampaigns({ emergency: true, page_size: 2 }),
    staleTime: 5 * 60 * 1000,
  })

  const activeCampaigns = campaignsData?.results ?? []
  const emergencyCampaigns = emergencyData?.results ?? []

  return (
    <>
      <SEOHead />

      {/* 1. Editorial Hero + Live Featured Spotlight */}
      <HeroSection />

      {/* 2. Dynamic East Africa Impact Counter */}
      <ImpactCounterSection />

      {/* 2. Interactive Category Discovery & Active Campaigns */}
      <section id="campaigns" className="py-12 sm:py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 safe-x">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
                Community Fundraisers
              </p>
              <h2 className="mt-1.5 font-display text-2xl font-extrabold tracking-tight text-slate-950 dark:text-white sm:text-3xl">
                {t('sections.newest')}
              </h2>
            </div>

            <Link
              to={viewAllHref}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary transition-colors hover:text-primary-dark"
            >
              <span>View all campaigns</span>
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
          </div>

          {/* Interactive Category Tabs + Location, Funding Status & Sort Controls */}
          <div className="mt-6 mb-8 flex flex-col gap-3">
            <div
              role="tablist"
              aria-label="Filter campaigns by category"
              className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar"
            >
              <button
                type="button"
                role="tab"
                aria-selected={selectedCategory === ''}
                onClick={() => setSelectedCategory('')}
                className={cn(
                  'shrink-0 whitespace-nowrap rounded-lg border px-4 py-2 text-sm font-medium transition-colors',
                  selectedCategory === ''
                    ? 'border-slate-950 bg-slate-950 text-white dark:border-white dark:bg-white dark:text-slate-950'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-950 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-slate-700 dark:hover:text-white',
                )}
              >
                All Causes
              </button>
              {categories.map(category => {
                const isSelected = selectedCategory === category.slug
                return (
                  <button
                    key={category.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setSelectedCategory(category.slug)}
                    className={cn(
                      'shrink-0 whitespace-nowrap rounded-lg border px-4 py-2 text-sm font-medium transition-colors',
                      isSelected
                        ? 'border-slate-950 bg-slate-950 text-white dark:border-white dark:bg-white dark:text-slate-950'
                        : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-950 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-slate-700 dark:hover:text-white',
                    )}
                  >
                    {category.name}
                  </button>
                )
              })}
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 lg:max-w-3xl">
              <div className="relative">
                <MapPinIcon className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <select
                  aria-label="Filter home campaigns by location"
                  value={selectedLocation}
                  onChange={e => setSelectedLocation(e.target.value)}
                  className="h-11 w-full rounded-xl border border-slate-200 bg-white pr-3 pl-9 text-base font-medium text-slate-800 transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 sm:h-10 sm:text-sm"
                >
                  <option value="">All Locations</option>
                  {locations.map(loc => (
                    <option key={loc.name} value={loc.name}>
                      {loc.name} ({loc.count})
                    </option>
                  ))}
                </select>
              </div>

              <select
                aria-label="Filter home campaigns by funding status"
                value={selectedFundingStatus}
                onChange={e => setSelectedFundingStatus(e.target.value)}
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-base font-medium text-slate-800 transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 sm:h-10 sm:text-sm"
              >
                <option value="">All Funding Stages</option>
                <option value="in_progress">Under Goal (In Progress)</option>
                <option value="over_50">50%+ Funded (Momentum)</option>
                <option value="almost_funded">75%+ (Almost Funded)</option>
                <option value="early">Early Stage (Under 50%)</option>
                <option value="funded">Goal Reached (100%+)</option>
              </select>

              <select
                aria-label="Sort home campaigns"
                value={selectedOrdering}
                onChange={e => setSelectedOrdering(e.target.value)}
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-base font-medium text-slate-800 transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 sm:h-10 sm:text-sm"
              >
                <option value="-created_at">Sort: Newest First</option>
                <option value="-progress_percentage">Sort: Closest to Goal</option>
                <option value="-raised_amount">Sort: Most Raised</option>
                <option value="-donor_count">Sort: Most Popular</option>
                <option value="deadline">Sort: Ending Soon</option>
              </select>
            </div>
          </div>

          <CampaignGrid
            campaigns={activeCampaigns}
            isLoading={campaignsLoading}
            emptyTitle="No active campaigns match these filters"
            emptyDescription="Explore all active causes or reset your location and funding status filters."
            emptyAction={
              <div className="flex flex-wrap justify-center gap-3">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setSelectedCategory('')
                    setSelectedLocation('')
                    setSelectedFundingStatus('')
                    setSelectedOrdering('-created_at')
                  }}
                >
                  Reset filters
                </Button>
                {isAuthenticated ? (
                  <Button size="sm" onClick={openCreateModal}>
                    Start a Campaign
                  </Button>
                ) : (
                  <Link to="/register">
                    <Button size="sm">Start a Campaign</Button>
                  </Link>
                )}
              </div>
            }
          />
        </div>
      </section>

      {/* 3. Urgent & Emergency Relief Spotlight */}
      {emergencyCampaigns.length > 0 && (
        <section className="border-y border-slate-200/80 bg-slate-50/80 py-12 dark:border-slate-800/80 dark:bg-slate-900/40 sm:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 safe-x">
            <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
                  Time-Sensitive Relief
                </p>
                <h2 className="mt-1.5 font-display text-2xl font-extrabold tracking-tight text-slate-950 dark:text-white sm:text-3xl">
                  {t('sections.emergency')}
                </h2>
              </div>
              <Link
                to="/search?emergency=true"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary transition-colors hover:text-primary-dark"
              >
                <span>See urgent causes</span>
                <ArrowRightIcon className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              {emergencyCampaigns.map(campaign => (
                <UrgentCampaignCard key={campaign.id} campaign={campaign} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 4. How It Works & Trusted Payment Infrastructure */}
      <section className="py-12 sm:py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 safe-x">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left Column: Editorial Process & Photo */}
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
                Transparent Giving
              </p>
              <h2 className="mt-1.5 font-display text-2xl font-extrabold tracking-tight text-slate-950 dark:text-white sm:text-3xl">
                Built for East Africa &amp; the Global Diaspora
              </h2>
              <p className="mt-3 text-base leading-relaxed text-slate-600 dark:text-slate-300">
                From local hospital referrals in Hargeisa to diaspora contributions abroad, every donation is tracked and delivered with full accountability.
              </p>

              <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800">
                <img
                  src={HERO_EDUCATION_IMAGE}
                  alt="Students learning inside a community-funded primary classroom"
                  className="aspect-[16/10] w-full object-cover"
                  loading="lazy"
                />
              </div>

              <div className="mt-8 space-y-6">
                {HOW_IT_WORKS_STEPS.map(step => (
                  <div key={step.number} className="flex gap-4">
                    <span className="font-display text-sm font-extrabold tabular-nums text-primary pt-0.5 shrink-0">
                      {step.number}
                    </span>
                    <div>
                      <h3 className="font-display text-base font-bold text-slate-950 dark:text-white">
                        {step.title}
                      </h3>
                      <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                        {step.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Column: Payment Methods & Trust Safeguards */}
            <div className="flex flex-col justify-between gap-6 lg:col-span-7">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900/70 sm:p-8">
                <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-display text-lg font-bold text-slate-950 dark:text-white sm:text-xl">
                      Local Mobile Money &amp; Global Card Rails
                    </h3>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                      Contribute using the payment method that works best wherever you live.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {PAYMENT_RAILS.map(rail => (
                    <div
                      key={rail.name}
                      className="rounded-xl border border-slate-200/90 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60"
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                          <rail.icon className="h-5 w-5" />
                        </div>
                        <div className="min-w-0">
                          <div className="font-display text-sm font-bold text-slate-950 dark:text-white">
                            {rail.name}
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400">
                            {rail.region}
                          </div>
                        </div>
                      </div>
                      <p className="mt-3 text-xs leading-relaxed text-slate-600 dark:text-slate-300 sm:text-sm">
                        {rail.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900/70 sm:p-8">
                <h3 className="font-display text-lg font-bold text-slate-950 dark:text-white">
                  Donor Verification &amp; Safeguards
                </h3>
                <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-3">
                  <div>
                    <DocumentCheckIcon className="h-5 w-5 text-secondary" />
                    <div className="mt-2 font-display text-sm font-bold text-slate-950 dark:text-white">
                      Identity &amp; Proof Check
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      Medical letters, IDs, and project details are reviewed before approval.
                    </p>
                  </div>
                  <div>
                    <ShieldCheckIcon className="h-5 w-5 text-secondary" />
                    <div className="mt-2 font-display text-sm font-bold text-slate-950 dark:text-white">
                      0% Platform Fee
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      Every dollar you pledge reaches verified beneficiaries directly.
                    </p>
                  </div>
                  <div>
                    <CheckBadgeIcon className="h-5 w-5 text-secondary" />
                    <div className="mt-2 font-display text-sm font-bold text-slate-950 dark:text-white">
                      Receipt &amp; Updates
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      Receive numbered receipts and progress milestones from campaign owners.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Focused Closing Call-to-Action */}
      <section className="pb-14 sm:pb-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 safe-x">
          <div className="flex flex-col justify-between gap-6 rounded-2xl border border-slate-800 bg-slate-950 px-6 py-10 text-white sm:px-10 sm:py-12 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
                Launch Your Fundraiser
              </p>
              <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                Ready to rally support for a family, school, or community cause?
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-300 sm:text-base">
                Create your campaign in minutes, upload verification documents, and start accepting ZAAD, eDahab, and international card donations.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center shrink-0">
              {isAuthenticated ? (
                <Button size="lg" fullWidth onClick={openCreateModal} className="whitespace-nowrap sm:w-auto">
                  <span>{t('nav.createCampaign')}</span>
                  <ArrowRightIcon className="h-4 w-4" />
                </Button>
              ) : (
                <Link to="/register" className="w-full sm:w-auto">
                  <Button size="lg" fullWidth className="whitespace-nowrap sm:w-auto">
                    <span>{t('nav.createCampaign')}</span>
                    <ArrowRightIcon className="h-4 w-4" />
                  </Button>
                </Link>
              )}
              <Link
                to="/about"
                className="inline-flex h-12 w-full items-center justify-center rounded-xl border border-slate-700 px-6 text-sm font-semibold text-white transition-colors hover:bg-slate-900 whitespace-nowrap sm:w-auto"
              >
                Learn how it works
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
