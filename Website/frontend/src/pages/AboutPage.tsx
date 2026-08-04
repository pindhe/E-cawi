import { Link } from 'react-router-dom'
import {
  HeartIcon, ShieldCheckIcon, GlobeAltIcon, BanknotesIcon,
  UserGroupIcon, SparklesIcon,
} from '@heroicons/react/24/outline'
import MarketingPageLayout, { PageCTA, SectionBlock } from '@/components/layout/MarketingPageLayout'
import Card from '@/components/ui/Card'

const values = [
  {
    icon: HeartIcon,
    title: 'Compassion First',
    description: 'Every campaign represents real people and real needs in our communities across Somaliland.',
  },
  {
    icon: ShieldCheckIcon,
    title: 'Trust & Verification',
    description: 'We review campaigns, verify documents, and flag suspicious activity to protect donors.',
  },
  {
    icon: GlobeAltIcon,
    title: 'Locally Built',
    description: 'Designed for Somaliland with local cities, trusted verification, and local payment rails.',
  },
  {
    icon: BanknotesIcon,
    title: 'Transparent Giving',
    description: 'Real-time progress tracking, public donation history, and clear campaign updates.',
  },
]

const stats = [
  { value: '8+', label: 'Cause Categories' },
  { value: '4', label: 'Payment Methods' },
  { value: '24h', label: 'Avg. Review Time' },
  { value: '100%', label: 'Platform Fee Free' },
]

const timeline = [
  { year: '2024', title: 'The Idea', text: 'Caawi was founded to fill the gap for trusted, local crowdfunding in Somaliland.' },
  { year: '2025', title: 'Platform Launch', text: 'We launched with verified medical, education, and emergency campaigns across major cities.' },
  { year: '2026', title: 'Growing Together', text: 'Expanding partnerships, mobile money integrations, and community outreach programs.' },
]

export default function AboutPage() {
  return (
    <MarketingPageLayout
      title="About Caawi"
      subtitle="Somaliland's trusted crowdfunding platform — connecting generous hearts with people who need help across medical, education, emergency, and community causes."
      seoDescription="Learn about Caawi, Somaliland's premier crowdfunding platform for verified campaigns and secure local donations."
      breadcrumbs={[{ label: 'About' }]}
      wide
    >
      <div className="grid gap-12 lg:grid-cols-5 lg:gap-16">
        <div className="lg:col-span-3 space-y-12">
          <SectionBlock title="Our Mission">
            <p>
              Caawi means &ldquo;help&rdquo; in Somali — and that is exactly what we exist to do. We believe
              that when communities come together, no challenge is too big. Our mission is to make
              fundraising accessible, transparent, and safe for everyone in Somaliland.
            </p>
            <p>
              Whether someone needs life-saving surgery, school rebuilding after floods, or support
              for orphan children, Caawi gives them a verified platform to share their story and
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

          <SectionBlock title="Why Choose Caawi?">
            <ul>
              <li>Verified campaigns with document review for medical and emergency cases</li>
              <li>Local payments: ZAAD, eDahab, Premier Wallet, and bank transfer</li>
              <li>Campaign updates, comments, and full progress transparency</li>
              <li>Easy-to-use English platform built for Somaliland communities</li>
              <li>Zero platform fees — 100% of donations go to campaigns</li>
            </ul>
          </SectionBlock>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <Card padding="lg" className="bg-gradient-to-br from-primary/5 to-secondary/5">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
              <SparklesIcon className="h-6 w-6 text-primary" />
            </div>
            <h3 className="text-lg font-bold">Built for Somaliland</h3>
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
              From Hargeisa to Berbera, Borama to Burao — Caawi serves communities across the nation
              with causes that matter locally.
            </p>
          </Card>

          <div className="grid grid-cols-2 gap-3">
            {stats.map(stat => (
              <Card key={stat.label} padding="md" className="text-center">
                <div className="text-2xl font-bold text-primary">{stat.value}</div>
                <div className="mt-1 text-xs text-gray-500">{stat.label}</div>
              </Card>
            ))}
          </div>

          <Card padding="lg">
            <UserGroupIcon className="h-8 w-8 text-primary" />
            <h3 className="mt-3 font-bold">Join Our Community</h3>
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
              Thousands of donors and campaign owners trust Caawi to make a difference every day.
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
        secondaryLabel="Start a Campaign"
        secondaryTo="/campaigns/create"
      />
    </MarketingPageLayout>
  )
}
