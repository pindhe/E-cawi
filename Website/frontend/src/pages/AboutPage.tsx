import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
  HeartIcon, ShieldCheckIcon, GlobeAltIcon, BanknotesIcon,
  UserGroupIcon, SparklesIcon,
} from '@heroicons/react/24/outline'
import MarketingPageLayout, { PageCTA, SectionBlock, HeroStatGrid } from '@/components/layout/MarketingPageLayout'
import { MarketingPageLoading } from '@/components/layout/MarketingPageStates'
import Card from '@/components/ui/Card'
import { useCreateCampaignModal } from '@/contexts/CreateCampaignModalContext'
import { useAuth } from '@/contexts/AuthContext'
import { getCategories, getPublicStats } from '@/services/campaignService'
import { getSiteSettings } from '@/services/contentService'
import { formatCompactStat } from '@/lib/utils'

const values = [
  {
    icon: HeartIcon,
    title: 'Compassion First',
    description: 'Every campaign represents real people and real needs in communities across East Africa.',
  },
  {
    icon: ShieldCheckIcon,
    title: 'Trust & Verification',
    description: 'We review campaigns, verify documents, and flag suspicious activity to protect donors.',
  },
  {
    icon: GlobeAltIcon,
    title: 'Locally Built',
    description: 'Designed for East Africa with local cities, trusted verification, and local payment rails.',
  },
  {
    icon: BanknotesIcon,
    title: 'Transparent Giving',
    description: 'Real-time progress tracking, public donation history, and clear campaign updates.',
  },
]

const timeline = [
  { year: '2024', title: 'The Idea', text: 'ilacaawi was founded to fill the gap for trusted, local crowdfunding in East Africa.' },
  { year: '2025', title: 'Platform Launch', text: 'We launched with verified medical, education, and emergency campaigns across major cities.' },
  { year: '2026', title: 'Growing Together', text: 'Expanding partnerships, mobile money integrations, and community outreach programs.' },
]

export default function AboutPage() {
  const { openCreateModal } = useCreateCampaignModal()
  const { isAuthenticated } = useAuth()

  const { data: stats, isLoading: statsLoading, isError: statsError } = useQuery({
    queryKey: ['public-stats'],
    queryFn: getPublicStats,
    staleTime: 5 * 60 * 1000,
  })

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: getCategories,
    staleTime: 10 * 60 * 1000,
  })

  const { data: settings } = useQuery({
    queryKey: ['site-settings'],
    queryFn: getSiteSettings,
    staleTime: 10 * 60 * 1000,
  })

  const statCards = [
    { value: stats ? formatCompactStat(stats.total_campaigns) : '—', label: 'Live Campaigns' },
    { value: stats ? formatCompactStat(stats.total_raised, 'currency') : '—', label: 'Total Raised' },
    { value: stats ? formatCompactStat(stats.total_donors) : '—', label: 'Donors' },
    { value: stats ? String(stats.total_cities || categories?.length || '—') : '—', label: 'Cities Served' },
  ]

  const subtitle = settings?.about_tagline
    || "East Africa's trusted crowdfunding platform — connecting generous hearts with people who need help."

  if (statsLoading) {
    return (
      <MarketingPageLayout title="About ilacaawi" breadcrumbs={[{ label: 'About' }]} wide>
        <MarketingPageLoading title="Loading about page" />
      </MarketingPageLayout>
    )
  }

  return (
    <MarketingPageLayout
      title="About ilacaawi"
      subtitle={subtitle}
      seoDescription="Learn about ilacaawi, East Africa's premier crowdfunding platform for verified campaigns and secure local donations."
      breadcrumbs={[{ label: 'About' }]}
      wide
      heroExtra={
        stats && !statsError ? <HeroStatGrid stats={statCards} /> : undefined
      }
    >
      <div className="grid gap-12 lg:grid-cols-5 lg:gap-16">
        <div className="lg:col-span-3 space-y-12">
          <SectionBlock title="Our Mission">
            <p>
              {settings?.about_mission || (
                <>
                  ilacaawi means &ldquo;help&rdquo; in Somali — and that is exactly what we exist to do. We believe
                  that when communities come together, no challenge is too big. Our mission is to make
                  fundraising accessible, transparent, and safe for everyone in East Africa.
                </>
              )}
            </p>
            <p>
              Whether someone needs life-saving surgery, school rebuilding after floods, or support
              for orphan children, ilacaawi gives them a verified platform to share their story and
              receive donations from people who care.
            </p>
          </SectionBlock>

          <SectionBlock title="Our Story">
            <div className="not-prose space-y-6">
              {timeline.map((item, i) => (
                <div key={item.year} className="relative flex gap-5 pl-2">
                  {i < timeline.length - 1 && (
                    <span className="absolute left-[1.15rem] top-10 h-full w-px bg-gray-200 dark:bg-gray-700" aria-hidden />
                  )}
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary ring-4 ring-white dark:ring-gray-950">
                    {item.year.slice(2)}
                  </div>
                  <div className="pb-2">
                    <p className="text-xs font-semibold uppercase tracking-wider text-primary">{item.year}</p>
                    <h3 className="font-bold text-gray-900 dark:text-white">{item.title}</h3>
                    <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">{item.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </SectionBlock>

          <SectionBlock title="Why Choose ilacaawi?">
            <ul>
              <li>Verified campaigns with document review for medical and emergency cases</li>
              <li>Local payments: ZAAD, eDahab, Premier Wallet, and bank transfer</li>
              <li>Campaign updates, comments, and full progress transparency</li>
              <li>Easy-to-use platform built for East Africa communities</li>
              <li>Zero platform fees — 100% of donations go to campaigns</li>
            </ul>
          </SectionBlock>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <Card padding="lg" className="bg-gradient-to-br from-primary/5 to-secondary/5">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
              <SparklesIcon className="h-6 w-6 text-primary" />
            </div>
            <h3 className="text-lg font-bold">Built for East Africa</h3>
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
              From Hargeisa to Berbera, Borama to Burao — ilacaawi serves communities across the region
              with causes that matter locally.
            </p>
          </Card>

          <div className="grid grid-cols-2 gap-3">
            {statCards.map(stat => (
              <Card key={stat.label} padding="md" className="text-center">
                <div className="text-2xl font-bold text-primary">{stat.value}</div>
                <div className="mt-1 text-xs text-gray-500">{stat.label}</div>
              </Card>
            ))}
          </div>

          {categories && categories.length > 0 && (
            <Card padding="lg">
              <h3 className="font-bold">Cause Categories</h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {categories.slice(0, 8).map(cat => (
                  <Link
                    key={cat.id}
                    to={`/search?category=${cat.slug}`}
                    className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700 transition hover:bg-primary/10 hover:text-primary dark:bg-gray-800 dark:text-gray-300"
                  >
                    {cat.name}
                  </Link>
                ))}
              </div>
            </Card>
          )}

          <Card padding="lg">
            <UserGroupIcon className="h-8 w-8 text-primary" />
            <h3 className="mt-3 font-bold">Join Our Community</h3>
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
              Thousands of donors and campaign owners trust ilacaawi to make a difference every day.
            </p>
            <Link to="/register" className="mt-4 inline-block text-sm font-semibold text-primary hover:underline">
              Create a free account →
            </Link>
          </Card>
        </div>
      </div>

      <section className="mt-16">
        <h2 className="mb-8 text-center text-2xl font-bold">Our Core Values</h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {values.map(value => (
            <Card key={value.title} hover padding="lg" className="text-center sm:text-left">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 sm:mx-0">
                <value.icon className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-bold">{value.title}</h3>
              <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">{value.description}</p>
            </Card>
          ))}
        </div>
      </section>

      <PageCTA
        title="Ready to Make a Difference?"
        description="Start a campaign for yourself or someone you care about, or explore causes that need your support today."
        primaryLabel="Explore Campaigns"
        primaryTo="/search"
        secondaryLabel={isAuthenticated ? 'Start a Campaign' : undefined}
        secondaryOnClick={isAuthenticated ? openCreateModal : undefined}
      />
    </MarketingPageLayout>
  )
}
