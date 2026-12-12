import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
  ArrowRightIcon,
  BanknotesIcon,
  CheckBadgeIcon,
  ChevronRightIcon,
  ClockIcon,
  DocumentCheckIcon,
  EnvelopeIcon,
  GlobeAltIcon,
  HeartIcon,
  HomeIcon,
  MapPinIcon,
  PhoneIcon,
  ShieldCheckIcon,
} from '@heroicons/react/24/outline'
import SEOHead from '@/components/layout/SEOHead'
import Button from '@/components/ui/Button'
import { useOpenCreateCampaignFromHere } from '@/hooks/useOpenCreateCampaignFromHere'
import { useAuth } from '@/contexts/AuthContext'
import { getPublicStats } from '@/services/campaignService'
import { getSiteSettings } from '@/services/contentService'
import { formatCompactStat, formatCurrency } from '@/lib/utils'
import { HERO_EDUCATION_IMAGE, HERO_FEATURE_IMAGE } from '@/assets/communityImages'

const CORE_VALUES = [
  {
    icon: HeartIcon,
    title: 'Compassion First',
    description: 'Every campaign represents real families, patients, and students across East Africa.',
  },
  {
    icon: ShieldCheckIcon,
    title: 'Document Verification',
    description: 'Moderators review national IDs, medical referrals, and local endorsements before launch.',
  },
  {
    icon: GlobeAltIcon,
    title: 'Local & Diaspora Reach',
    description: 'Connects givers inside Somaliland and East Africa with supporters around the world.',
  },
  {
    icon: BanknotesIcon,
    title: '0% Platform Fee',
    description: 'Every dollar pledged goes directly to the campaign with full progress visibility.',
  },
]

const MILESTONES = [
  {
    year: '2024',
    title: 'Founded With Community Focus',
    text: 'E-cawi began in Hargeisa to replace informal social-media fundraising with a structured, verifiable platform.',
  },
  {
    year: '2025',
    title: 'Verified Medical & School Relief',
    text: 'Launched document-checked campaigns for urgent medical surgeries, primary school rebuilds, and orphan care.',
  },
  {
    year: '2026',
    title: 'Unified Local & Card Giving',
    text: 'Integrated ZAAD, eDahab, Stripe cards, and bank transfers so local and diaspora donors can give in seconds.',
  },
]

const VERIFICATION_STEPS = [
  {
    number: '01',
    title: 'Identity & Supporting Proof',
    detail: 'Campaign creators submit identification alongside hospital referral letters or community project records.',
  },
  {
    number: '02',
    title: 'Manual Moderation Review',
    detail: 'Every fundraiser is reviewed for clarity, accuracy, and payout destination details before going live.',
  },
  {
    number: '03',
    title: 'Receipts & Milestone Updates',
    detail: 'Donors receive numbered confirmation receipts and can follow updates posted directly by organizers.',
  },
]

export default function AboutPage() {
  const openCreateModal = useOpenCreateCampaignFromHere()
  const { isAuthenticated } = useAuth()

  const { data: stats } = useQuery({
    queryKey: ['public-stats'],
    queryFn: getPublicStats,
    staleTime: 5 * 60 * 1000,
  })

  const { data: settings } = useQuery({
    queryKey: ['site-settings'],
    queryFn: getSiteSettings,
    staleTime: 10 * 60 * 1000,
  })

  const tagline =
    settings?.about_tagline ||
    "East Africa's trusted crowdfunding platform — connecting generous hearts with verified community needs."

  const missionText =
    settings?.about_mission ||
    'E-cawi ("electronic help" in Somali) exists to make fundraising accessible, verifiable, and safe for every family, school, and community initiative across East Africa.'

  const statItems = [
    {
      label: 'Total Raised',
      value: stats ? formatCurrency(stats.total_raised) : '—',
      sub: 'Verified community contributions',
    },
    {
      label: 'Live Campaigns',
      value: stats ? formatCompactStat(stats.total_campaigns) : '—',
      sub: 'Active medical & relief causes',
    },
    {
      label: 'Donors',
      value: stats ? formatCompactStat(stats.total_donors) : '—',
      sub: 'Local & global supporters',
    },
    {
      label: 'Cities Served',
      value: stats ? String(stats.total_cities || '—') : '—',
      sub: 'Hargeisa, Burao, Berbera, Borama & more',
    },
  ]

  return (
    <>
      <SEOHead
        title="About E-cawi"
        description="Learn about E-cawi, East Africa's trusted crowdfunding platform for verified medical, education, and community campaigns."
      />

      {/* 1. Editorial Hero + Live Metrics Strip */}
      <section className="border-b border-slate-200/80 bg-[#fafaf9] dark:border-slate-800/80 dark:bg-[#090d16]">
        <div className="mx-auto max-w-7xl px-4 pt-8 pb-12 sm:px-6 sm:pt-12 sm:pb-14 lg:px-8 lg:pt-16 lg:pb-16 safe-x">
          {/* Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            className="mb-6 flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400"
          >
            <Link to="/" className="inline-flex items-center gap-1 transition-colors hover:text-slate-950 dark:hover:text-white">
              <HomeIcon className="h-4 w-4" />
              <span>Home</span>
            </Link>
            <ChevronRightIcon className="h-3.5 w-3.5 opacity-60" />
            <span className="font-medium text-slate-950 dark:text-white">About</span>
          </nav>

          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-6">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary sm:text-sm">
                About E-cawi · East Africa Crowdfunding
              </p>
              <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-slate-950 dark:text-white sm:text-5xl lg:leading-[1.08]">
                Built on Community Trust, Accountability &amp; Dignity
              </h1>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:mt-5 sm:text-lg">
                {tagline}
              </p>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
                <Link to="/search" className="w-full sm:w-auto">
                  <Button size="lg" fullWidth className="sm:w-auto sm:min-w-[180px]">
                    <span>Explore Campaigns</span>
                    <ArrowRightIcon className="h-4 w-4" />
                  </Button>
                </Link>
                {isAuthenticated ? (
                  <Button
                    size="lg"
                    variant="outline"
                    fullWidth
                    className="sm:w-auto sm:min-w-[170px]"
                    onClick={openCreateModal}
                  >
                    Start a Campaign
                  </Button>
                ) : (
                  <Link to="/register" className="w-full sm:w-auto">
                    <Button size="lg" variant="outline" fullWidth className="sm:w-auto sm:min-w-[170px]">
                      Start a Campaign
                    </Button>
                  </Link>
                )}
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-900 shadow-xl dark:border-slate-800">
                <img
                  src={HERO_FEATURE_IMAGE}
                  alt="Community leaders and health professionals working together outside Hargeisa Community Health Center"
                  className="aspect-[16/10] w-full object-cover"
                />
                <div
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-transparent"
                  aria-hidden
                />
                <div className="absolute inset-x-4 bottom-4 flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-white sm:inset-x-6 sm:bottom-5 sm:text-sm">
                  <span className="inline-flex items-center gap-1.5">
                    <CheckBadgeIcon className="h-4 w-4 text-emerald-400" />
                    <span>Document-verified community relief</span>
                  </span>
                  <span className="text-white/80">Hargeisa · Burao · Berbera · Borama</span>
                </div>
              </div>
            </div>
          </div>

          {/* Typographic KPI strip */}
          <div className="mt-10 border-t border-slate-200/90 pt-8 dark:border-slate-800/90 sm:mt-14 sm:pt-10">
            <div className="grid grid-cols-2 gap-x-6 gap-y-6 lg:grid-cols-4 lg:gap-8">
              {statItems.map(stat => (
                <div key={stat.label}>
                  <div className="font-display text-2xl font-extrabold tracking-tight text-slate-950 tabular-nums dark:text-white sm:text-3xl">
                    {stat.value}
                  </div>
                  <div className="mt-1 text-sm font-semibold text-slate-800 dark:text-slate-200">
                    {stat.label}
                  </div>
                  <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    {stat.sub}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 2. Mission, Verification Safeguards & Story */}
      <section className="py-12 sm:py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 safe-x">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-14">
            {/* Left: Mission & Verification Process */}
            <div className="space-y-12 lg:col-span-7">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
                  Our Mission
                </p>
                <h2 className="mt-1.5 font-display text-2xl font-extrabold tracking-tight text-slate-950 dark:text-white sm:text-3xl">
                  Why E-cawi Exists
                </h2>
                <div className="mt-4 space-y-4 text-base leading-relaxed text-slate-600 dark:text-slate-300">
                  <p>{missionText}</p>
                  <p>
                    Whether a family needs urgent medical treatment abroad, a neighborhood is rebuilding classrooms damaged by floods, or orphans need year-round schooling and meals, E-cawi replaces scattered requests with one verifiable destination where every contribution is accounted for.
                  </p>
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
                  How We Protect Donors
                </p>
                <h2 className="mt-1.5 font-display text-2xl font-extrabold tracking-tight text-slate-950 dark:text-white sm:text-3xl">
                  Three-Step Campaign Verification
                </h2>

                <div className="mt-6 space-y-5">
                  {VERIFICATION_STEPS.map(step => (
                    <div
                      key={step.number}
                      className="flex gap-4 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900/60"
                    >
                      <span className="font-display text-sm font-extrabold tabular-nums text-primary pt-0.5 shrink-0">
                        {step.number}
                      </span>
                      <div>
                        <h3 className="font-display text-base font-bold text-slate-950 dark:text-white">
                          {step.title}
                        </h3>
                        <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                          {step.detail}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right: Story Timeline & Education Spotlight */}
            <div className="space-y-6 lg:col-span-5">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900/70 sm:p-7">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
                  Our Journey
                </p>
                <h3 className="mt-1.5 font-display text-xl font-bold text-slate-950 dark:text-white">
                  Platform Milestones
                </h3>

                <div className="mt-6 space-y-6">
                  {MILESTONES.map(item => (
                    <div
                      key={item.year}
                      className="border-b border-slate-200/80 pb-5 last:border-none last:pb-0 dark:border-slate-800"
                    >
                      <span className="font-display text-xs font-extrabold uppercase tracking-wider tabular-nums text-primary">
                        {item.year}
                      </span>
                      <h4 className="mt-1 font-display text-base font-bold text-slate-950 dark:text-white">
                        {item.title}
                      </h4>
                      <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                        {item.text}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900/70">
                <img
                  src={HERO_EDUCATION_IMAGE}
                  alt="Students studying together in a rebuilt East African classroom"
                  className="aspect-[16/10] w-full object-cover"
                  loading="lazy"
                />
                <div className="p-5 sm:p-6">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-secondary">
                    <DocumentCheckIcon className="h-4 w-4" />
                    <span>Real Community Outcomes</span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    From Hargeisa to Berbera, Borama to Burao, diaspora supporters and local neighbors partner directly on causes that transform daily life.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Core Principles */}
      <section className="border-y border-slate-200/80 bg-slate-50/80 py-12 dark:border-slate-800/80 dark:bg-slate-900/40 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 safe-x">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
              What Guides Us
            </p>
            <h2 className="mt-1.5 font-display text-2xl font-extrabold tracking-tight text-slate-950 dark:text-white sm:text-3xl">
              Our Core Principles
            </h2>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {CORE_VALUES.map(value => (
              <div
                key={value.title}
                className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <value.icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-display text-base font-bold text-slate-950 dark:text-white">
                  {value.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {value.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Regional Support & Closing CTA */}
      <section className="py-12 sm:py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 safe-x space-y-10">
          {/* Regional office & help links */}
          <div className="grid grid-cols-1 gap-6 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900/70 sm:p-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
                Local Presence
              </p>
              <h2 className="mt-1.5 font-display text-xl font-bold text-slate-950 dark:text-white sm:text-2xl">
                Questions or Need Help Verifying a Cause?
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Reach our team in Hargeisa for campaign verification support, donor inquiries, or payment assistance.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:col-span-7">
              <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60">
                <MapPinIcon className="h-5 w-5 text-primary" />
                <div className="mt-2 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Office
                </div>
                <div className="mt-1 text-sm font-medium text-slate-950 dark:text-white">
                  {settings?.office_address || 'Hargeisa, East Africa'}
                </div>
              </div>

              <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60">
                <EnvelopeIcon className="h-5 w-5 text-primary" />
                <div className="mt-2 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Email
                </div>
                <a
                  href={`mailto:${settings?.support_email || 'support@e-cawi.so'}`}
                  className="mt-1 block truncate text-sm font-medium text-slate-950 hover:text-primary dark:text-white"
                >
                  {settings?.support_email || 'support@e-cawi.so'}
                </a>
              </div>

              <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60">
                <ClockIcon className="h-5 w-5 text-primary" />
                <div className="mt-2 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Support Hours
                </div>
                <div className="mt-1 text-sm font-medium text-slate-950 dark:text-white">
                  {settings?.support_hours_weekdays || 'Sat – Thu · 8:00 AM – 6:00 PM'}
                </div>
                {settings?.support_phone && (
                  <a
                    href={`tel:${settings.support_phone.replace(/\s+/g, '')}`}
                    className="mt-1 inline-flex items-center gap-1 text-xs text-slate-500 hover:text-primary dark:text-slate-400"
                  >
                    <PhoneIcon className="h-3.5 w-3.5" />
                    <span>{settings.support_phone}</span>
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Closing CTA */}
          <div className="flex flex-col justify-between gap-6 rounded-2xl border border-slate-800 bg-slate-950 px-6 py-10 text-white sm:px-10 sm:py-12 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <h2 className="font-display text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                Ready to Make a Difference Today?
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-300 sm:text-base">
                Support a verified campaign in seconds via ZAAD, eDahab, or card, or launch your own community fundraiser.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center shrink-0">
              <Link to="/search" className="w-full sm:w-auto">
                <Button size="lg" className="w-full whitespace-nowrap sm:w-auto">
                  <span>Explore Campaigns</span>
                  <ArrowRightIcon className="h-4 w-4" />
                </Button>
              </Link>
              {isAuthenticated ? (
                <button
                  type="button"
                  onClick={openCreateModal}
                  className="inline-flex h-12 w-full items-center justify-center rounded-xl border border-slate-700 px-6 text-sm font-semibold text-white transition-colors hover:bg-slate-900 whitespace-nowrap sm:w-auto"
                >
                  Start a Campaign
                </button>
              ) : (
                <Link
                  to="/help"
                  className="inline-flex h-12 w-full items-center justify-center rounded-xl border border-slate-700 px-6 text-sm font-semibold text-white transition-colors hover:bg-slate-900 whitespace-nowrap sm:w-auto"
                >
                  Help Center
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
