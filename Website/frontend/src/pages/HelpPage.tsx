import { useMemo, useState, type ComponentType } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
  ArrowRightIcon,
  BookOpenIcon,
  ChevronRightIcon,
  ClockIcon,
  Cog6ToothIcon,
  CreditCardIcon,
  DocumentTextIcon,
  EnvelopeIcon,
  HeartIcon,
  HomeIcon,
  MagnifyingGlassIcon,
  MapPinIcon,
  MegaphoneIcon,
  PhoneIcon,
  RocketLaunchIcon,
  ShieldCheckIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline'
import SEOHead from '@/components/layout/SEOHead'
import Accordion from '@/components/ui/Accordion'
import Button from '@/components/ui/Button'
import { MarketingPageError, MarketingPageLoading } from '@/components/layout/MarketingPageStates'
import { cn } from '@/lib/utils'
import { useOpenCreateCampaignFromHere } from '@/hooks/useOpenCreateCampaignFromHere'
import { useAuth } from '@/contexts/AuthContext'
import { getFAQ, getHelpArticles, getSiteSettings } from '@/services/contentService'
import type { HelpArticleSummary } from '@/types'

const iconMap: Record<string, ComponentType<{ className?: string }>> = {
  rocket: RocketLaunchIcon,
  megaphone: MegaphoneIcon,
  heart: HeartIcon,
  credit: CreditCardIcon,
  shield: ShieldCheckIcon,
  cog: Cog6ToothIcon,
  document: DocumentTextIcon,
}

const quickResources = [
  { label: 'Frequently Asked Questions', to: '/faq', desc: 'Answers to common donor & creator questions' },
  { label: 'About E-cawi', to: '/about', desc: 'Our mission, team, and verification process' },
  { label: 'Privacy Policy', to: '/privacy', desc: 'How we safeguard personal & payment data' },
  { label: 'Terms of Service', to: '/terms', desc: 'Campaign guidelines and platform policies' },
]

function HelpGuideCard({
  topic,
  onCreateCampaign,
  isAuthenticated,
}: {
  topic: HelpArticleSummary
  onCreateCampaign: () => void
  isAuthenticated: boolean
}) {
  const Icon = iconMap[topic.icon] || DocumentTextIcon

  return (
    <div className="group flex h-full flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 transition-all duration-200 hover:border-slate-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900/70 dark:hover:border-slate-700">
      <div>
        <div className="flex items-center justify-between gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Icon className="h-5 w-5" />
          </div>
          <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
            {topic.tag}
          </span>
        </div>

        <Link to={`/help/${topic.slug}`} className="mt-4 block">
          <h3 className="font-display text-lg font-bold text-slate-950 transition-colors group-hover:text-primary dark:text-white">
            {topic.title}
          </h3>
        </Link>

        <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          {topic.summary}
        </p>
      </div>

      <div className="mt-5 flex items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
        <Link
          to={`/help/${topic.slug}`}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary transition-colors hover:text-primary-dark"
        >
          <span>Read guide</span>
          <ArrowRightIcon className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
        </Link>

        {topic.link_action === 'createCampaign' && (
          isAuthenticated ? (
            <button
              type="button"
              onClick={onCreateCampaign}
              className="text-xs font-semibold text-slate-600 transition-colors hover:text-slate-950 dark:text-slate-300 dark:hover:text-white"
            >
              Launch modal →
            </button>
          ) : (
            <Link
              to="/register"
              className="text-xs font-semibold text-slate-600 transition-colors hover:text-slate-950 dark:text-slate-300 dark:hover:text-white"
            >
              Get started →
            </Link>
          )
        )}
      </div>
    </div>
  )
}

export default function HelpPage() {
  const [query, setQuery] = useState('')
  const [activeTag, setActiveTag] = useState('All')
  const openCreateModal = useOpenCreateCampaignFromHere()
  const { isAuthenticated } = useAuth()

  const { data: topics, isLoading, isError } = useQuery({
    queryKey: ['help-articles'],
    queryFn: getHelpArticles,
    staleTime: 10 * 60 * 1000,
  })

  const { data: settings } = useQuery({
    queryKey: ['site-settings'],
    queryFn: getSiteSettings,
    staleTime: 10 * 60 * 1000,
  })

  const { data: faqCategories } = useQuery({
    queryKey: ['faq'],
    queryFn: getFAQ,
    staleTime: 10 * 60 * 1000,
  })

  const tags = useMemo(() => {
    if (!topics) return ['All']
    return ['All', ...new Set(topics.map(t => t.tag))]
  }, [topics])

  const filtered = useMemo(() => {
    if (!topics) return []
    const q = query.trim().toLowerCase()
    return topics.filter(t => {
      const matchesTag = activeTag === 'All' || t.tag === activeTag
      const matchesQuery =
        !q ||
        t.title.toLowerCase().includes(q) ||
        t.summary.toLowerCase().includes(q) ||
        t.tag.toLowerCase().includes(q)
      return matchesTag && matchesQuery
    })
  }, [topics, query, activeTag])

  const featuredFaqItems = useMemo(() => {
    if (!faqCategories) return []
    return faqCategories.flatMap(cat => cat.items).slice(0, 4)
  }, [faqCategories])

  const supportEmail = settings?.support_email || 'support@e-cawi.so'
  const supportPhone = settings?.support_phone || '+252 63 456 7890'
  const officeAddress = settings?.office_address || 'Hargeisa, East Africa'

  return (
    <>
      <SEOHead
        title="Help Center"
        description="E-cawi Help Center — guides for creating verified campaigns, making donations with ZAAD, eDahab, and cards, and managing your account."
      />

      {/* 1. Editorial Help Center Hero */}
      <section className="border-b border-slate-200/80 bg-[#fafaf9] dark:border-slate-800/80 dark:bg-[#090d16]">
        <div className="mx-auto max-w-7xl px-4 pt-8 pb-12 sm:px-6 sm:pt-12 sm:pb-14 lg:px-8 lg:pt-16 lg:pb-16 safe-x">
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
            <span className="font-medium text-slate-950 dark:text-white">Help Center</span>
          </nav>

          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-end lg:gap-12">
            <div className="lg:col-span-7">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary sm:text-sm">
                Help Center · Guides &amp; Support
              </p>
              <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-slate-950 dark:text-white sm:text-5xl lg:leading-[1.08]">
                How Can We Help You Today?
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg">
                Clear guides for launching verified fundraisers, donating with ZAAD, eDahab, or card, and managing receipts.
              </p>

              {/* Search Input */}
              <div className="mt-7 max-w-xl">
                <div className="relative">
                  <MagnifyingGlassIcon className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-slate-400" />
                  <input
                    type="search"
                    value={query}
                    onChange={e => setQuery(e.target.value)}
                    placeholder="Search help guides (e.g. ZAAD, verification, campaign)..."
                    aria-label="Search help guides"
                    className="h-12 w-full rounded-xl border border-slate-200 bg-white pr-11 pl-12 text-base text-slate-950 shadow-sm transition-colors placeholder:text-slate-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 dark:border-slate-800 dark:bg-slate-900 dark:text-white"
                  />
                  {query && (
                    <button
                      type="button"
                      onClick={() => setQuery('')}
                      aria-label="Clear search"
                      className="absolute top-1/2 right-1.5 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                    >
                      <XMarkIcon className="h-4 w-4" />
                    </button>
                  )}
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium text-slate-500 dark:text-slate-400 sm:text-sm">
                  <span className="inline-flex items-center gap-1.5">
                    <BookOpenIcon className="h-4 w-4 text-primary" />
                    <span className="tabular-nums">{topics?.length ?? 6} guides</span>
                  </span>
                  <span aria-hidden>·</span>
                  <span className="inline-flex items-center gap-1.5">
                    <ClockIcon className="h-4 w-4 text-primary" />
                    <span>{settings?.response_time || 'Within 24 hours'}</span>
                  </span>
                  <span aria-hidden>·</span>
                  <span>Donors &amp; organizers</span>
                </div>
              </div>
            </div>

            {/* Right Hero Quick Paths */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:col-span-5">
              {isAuthenticated ? (
                <button
                  type="button"
                  onClick={openCreateModal}
                  className="group rounded-2xl border border-slate-200 bg-white p-5 text-left transition-all hover:border-primary/40 hover:shadow-md dark:border-slate-800 dark:bg-slate-900/80"
                >
                  <MegaphoneIcon className="h-6 w-6 text-primary" />
                  <div className="mt-3 font-display text-sm font-bold text-slate-950 dark:text-white">
                    Start a Campaign
                  </div>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                    Launch a new verified fundraiser now.
                  </p>
                </button>
              ) : (
                <Link
                  to="/register"
                  className="group rounded-2xl border border-slate-200 bg-white p-5 transition-all hover:border-primary/40 hover:shadow-md dark:border-slate-800 dark:bg-slate-900/80"
                >
                  <MegaphoneIcon className="h-6 w-6 text-primary" />
                  <div className="mt-3 font-display text-sm font-bold text-slate-950 dark:text-white">
                    Start a Campaign
                  </div>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                    Create an account and launch a cause.
                  </p>
                </Link>
              )}

              <Link
                to="/faq"
                className="group rounded-2xl border border-slate-200 bg-white p-5 transition-all hover:border-primary/40 hover:shadow-md dark:border-slate-800 dark:bg-slate-900/80"
              >
                <DocumentTextIcon className="h-6 w-6 text-secondary" />
                <div className="mt-3 font-display text-sm font-bold text-slate-950 dark:text-white">
                  Browse Full FAQ
                </div>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                  Quick answers on fees &amp; payouts.
                </p>
              </Link>

              <Link
                to="/search"
                className="group rounded-2xl border border-slate-200 bg-white p-5 transition-all hover:border-primary/40 hover:shadow-md dark:border-slate-800 dark:bg-slate-900/80"
              >
                <HeartIcon className="h-6 w-6 text-primary" />
                <div className="mt-3 font-display text-sm font-bold text-slate-950 dark:text-white">
                  Explore Campaigns
                </div>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                  Support active causes across East Africa.
                </p>
              </Link>

              <a
                href={`mailto:${supportEmail}`}
                className="group rounded-2xl border border-slate-200 bg-white p-5 transition-all hover:border-primary/40 hover:shadow-md dark:border-slate-800 dark:bg-slate-900/80"
              >
                <EnvelopeIcon className="h-6 w-6 text-secondary" />
                <div className="mt-3 font-display text-sm font-bold text-slate-950 dark:text-white">
                  Direct Email Support
                </div>
                <p className="mt-1 truncate text-xs text-slate-600 dark:text-slate-400">
                  {supportEmail}
                </p>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Guides Grid & Direct Support Sidebar */}
      <section className="py-12 sm:py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 safe-x">
          {isLoading && <MarketingPageLoading title="Loading help guides" />}
          {isError && <MarketingPageError title="Could not load help center" />}

          {topics && (
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
              {/* Main Guides Column */}
              <div className="lg:col-span-8">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
                      Knowledge Base
                    </p>
                    <h2 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-slate-950 dark:text-white">
                      Browse Step-by-Step Guides
                    </h2>
                  </div>
                  <span className="text-sm font-medium text-slate-500 tabular-nums dark:text-slate-400">
                    Showing {filtered.length} of {topics.length} guides
                  </span>
                </div>

                {/* Interactive Category Filter Tabs */}
                <div
                  role="tablist"
                  aria-label="Filter help topics"
                  className="no-scrollbar mt-6 mb-7 flex items-center gap-2 overflow-x-auto pb-1"
                >
                  {tags.map(tag => {
                    const isSelected = tag === activeTag
                    return (
                      <button
                        key={tag}
                        type="button"
                        role="tab"
                        aria-selected={isSelected}
                        onClick={() => setActiveTag(tag)}
                        className={cn(
                          'min-h-11 shrink-0 whitespace-nowrap rounded-lg border px-4 py-2 text-sm font-medium transition-colors',
                          isSelected
                            ? 'border-slate-950 bg-slate-950 text-white dark:border-white dark:bg-white dark:text-slate-950'
                            : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-950 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-slate-700 dark:hover:text-white',
                        )}
                      >
                        {tag}
                      </button>
                    )
                  })}
                </div>

                {filtered.length > 0 ? (
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    {filtered.map(topic => (
                      <HelpGuideCard
                        key={topic.slug}
                        topic={topic}
                        onCreateCampaign={openCreateModal}
                        isAuthenticated={isAuthenticated}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 px-6 py-12 text-center dark:border-slate-700 dark:bg-slate-900/40">
                    <p className="font-display text-base font-bold text-slate-900 dark:text-white">
                      No matching guides found
                    </p>
                    <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
                      Try clearing your search or switching back to all help topics.
                    </p>
                    <div className="mt-5 flex flex-wrap justify-center gap-3">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setQuery('')
                          setActiveTag('All')
                        }}
                      >
                        Reset filters
                      </Button>
                      <Link to="/faq">
                        <Button size="sm">View FAQ</Button>
                      </Link>
                    </div>
                  </div>
                )}

                {/* Featured FAQ Preview */}
                {featuredFaqItems.length > 0 && (
                  <div className="mt-12 border-t border-slate-200 pt-10 dark:border-slate-800">
                    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
                          Quick Answers
                        </p>
                        <h2 className="mt-1 font-display text-xl font-extrabold tracking-tight text-slate-950 dark:text-white sm:text-2xl">
                          Popular Questions
                        </h2>
                      </div>
                      <Link
                        to="/faq"
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:text-primary-dark"
                      >
                        <span>View all FAQ</span>
                        <ArrowRightIcon className="h-4 w-4" />
                      </Link>
                    </div>

                    <Accordion items={featuredFaqItems} />
                  </div>
                )}
              </div>

              {/* Right Support Sidebar */}
              <aside className="space-y-6 lg:col-span-4">
                <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900/70">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
                    Direct Support
                  </p>
                  <h3 className="mt-1.5 font-display text-lg font-bold text-slate-950 dark:text-white">
                    Reach Our Team
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {settings?.response_time || 'Our verification and donor support team responds within 24 hours.'}
                  </p>

                  <ul className="mt-5 space-y-3 border-t border-slate-100 pt-5 text-sm dark:border-slate-800">
                    <li className="flex items-start gap-3">
                      <MapPinIcon className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                      <span className="text-slate-700 dark:text-slate-300">{officeAddress}</span>
                    </li>
                    <li>
                      <a
                        href={`mailto:${supportEmail}`}
                        className="flex items-center gap-3 text-slate-700 transition-colors hover:text-primary dark:text-slate-300"
                      >
                        <EnvelopeIcon className="h-4 w-4 shrink-0 text-primary" />
                        <span className="truncate">{supportEmail}</span>
                      </a>
                    </li>
                    <li>
                      <a
                        href={`tel:${supportPhone.replace(/\s+/g, '')}`}
                        className="flex items-center gap-3 text-slate-700 transition-colors hover:text-primary dark:text-slate-300"
                      >
                        <PhoneIcon className="h-4 w-4 shrink-0 text-primary" />
                        <span>{supportPhone}</span>
                      </a>
                    </li>
                    <li className="flex items-start gap-3">
                      <ClockIcon className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                      <span className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                        {settings?.support_hours_weekdays || 'Sat – Thu · 8:00 AM – 6:00 PM'}
                      </span>
                    </li>
                  </ul>

                  <a
                    href={`mailto:${supportEmail}`}
                    className="mt-6 inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-slate-950 px-4 text-sm font-semibold text-white transition-colors hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-200"
                  >
                    <EnvelopeIcon className="h-4 w-4" />
                    <span>Email Support Team</span>
                  </a>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900/70">
                  <h3 className="font-display text-base font-bold text-slate-950 dark:text-white">
                    Platform Resources
                  </h3>
                  <ul className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
                    {quickResources.map(item => (
                      <li key={item.to} className="py-3 first:pt-0 last:pb-0">
                        <Link to={item.to} className="group block">
                          <div className="flex items-center justify-between text-sm font-semibold text-slate-900 transition-colors group-hover:text-primary dark:text-white">
                            <span>{item.label}</span>
                            <ArrowRightIcon className="h-3.5 w-3.5 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
                          </div>
                          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                            {item.desc}
                          </p>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </aside>
            </div>
          )}

          {/* Closing CTA */}
          <div className="mt-14 flex flex-col justify-between gap-6 rounded-2xl border border-slate-800 bg-slate-950 px-6 py-10 text-white sm:px-10 sm:py-12 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
                Ready to Get Started
              </p>
              <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                Launch a Campaign or Support a Verified Cause Today
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-300 sm:text-base">
                Zero platform fees. 100% of every ZAAD, eDahab, card, or bank contribution supports verified community needs.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center shrink-0">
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
              <Link
                to="/search"
                className="inline-flex h-12 w-full items-center justify-center rounded-xl border border-slate-700 px-6 text-sm font-semibold text-white transition-colors hover:bg-slate-900 whitespace-nowrap sm:w-auto"
              >
                Explore Campaigns
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
