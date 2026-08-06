import { useMemo, useState, type ComponentType } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
  RocketLaunchIcon, MegaphoneIcon, HeartIcon, Cog6ToothIcon,
  CreditCardIcon, ShieldCheckIcon, MagnifyingGlassIcon,
  ChatBubbleLeftRightIcon, DocumentTextIcon, BookOpenIcon,
  ClockIcon, UserGroupIcon,
} from '@heroicons/react/24/outline'
import MarketingPageLayout, { PageCTA } from '@/components/layout/MarketingPageLayout'
import { MarketingPageError, MarketingPageLoading } from '@/components/layout/MarketingPageStates'
import Card from '@/components/ui/Card'
import { cn } from '@/lib/utils'
import { useOpenCreateCampaignFromHere } from '@/hooks/useOpenCreateCampaignFromHere'
import { useAuth } from '@/contexts/AuthContext'
import { getHelpArticles, getSiteSettings } from '@/services/contentService'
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

const quickLinks = [
  { label: 'FAQ', to: '/faq', icon: DocumentTextIcon, desc: 'Common questions answered' },
  { label: 'Contact Support', to: '/contact', icon: ChatBubbleLeftRightIcon, desc: 'Get personal help' },
  { label: 'Privacy Policy', to: '/privacy', icon: ShieldCheckIcon, desc: 'How we protect data' },
  { label: 'Terms of Service', to: '/terms', icon: DocumentTextIcon, desc: 'Platform rules' },
]

function HelpTopicCard({ topic, onCreateCampaign, isAuthenticated }: {
  topic: HelpArticleSummary
  onCreateCampaign: () => void
  isAuthenticated: boolean
}) {
  const Icon = iconMap[topic.icon] || DocumentTextIcon

  const card = (
    <Card hover padding="lg" className="h-full">
      <div className="flex items-start justify-between gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10">
          <Icon className="h-5 w-5 text-primary" />
        </div>
        <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-gray-500 dark:bg-gray-800">
          {topic.tag}
        </span>
      </div>
      <h3 className="mt-4 font-bold">{topic.title}</h3>
      <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">{topic.summary}</p>
      <span className="mt-4 inline-block text-sm font-semibold text-primary">Read guide →</span>
    </Card>
  )

  if (topic.link_action === 'createCampaign') {
    if (isAuthenticated) {
      return (
        <button type="button" onClick={onCreateCampaign} className="text-left">
          {card}
        </button>
      )
    }
    return <Link to="/register">{card}</Link>
  }

  if (topic.link_href) {
    return <Link to={topic.link_href}>{card}</Link>
  }

  return <Link to={`/help/${topic.slug}`}>{card}</Link>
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

  const tags = useMemo(() => {
    if (!topics) return ['All']
    return ['All', ...new Set(topics.map(t => t.tag))]
  }, [topics])

  const filtered = useMemo(() => {
    if (!topics) return []
    const q = query.trim().toLowerCase()
    return topics.filter(t => {
      const matchesTag = activeTag === 'All' || t.tag === activeTag
      const matchesQuery = !q
        || t.title.toLowerCase().includes(q)
        || t.summary.toLowerCase().includes(q)
        || t.tag.toLowerCase().includes(q)
      return matchesTag && matchesQuery
    })
  }, [topics, query, activeTag])

  return (
    <MarketingPageLayout
      title="Help Center"
      subtitle="Guides, resources, and support to help you get the most out of ilacaawi — whether you're donating or fundraising."
      seoDescription="ilacaawi Help Center — guides for creating campaigns, making donations, payments, and account settings."
      breadcrumbs={[{ label: 'Help Center' }]}
      wide
      heroExtra={
        <div className="space-y-5">
          <div className="relative max-w-xl">
            <MagnifyingGlassIcon className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
            <input
              type="search"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Search help topics..."
              className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-12 pr-4 text-gray-900 shadow-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 dark:border-gray-700 dark:bg-gray-900 dark:text-white"
            />
          </div>
          <div className="flex flex-wrap gap-4 text-sm text-white/90">
            <span className="inline-flex items-center gap-1.5">
              <BookOpenIcon className="h-4 w-4" />
              {topics?.length ?? 6} guides
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ClockIcon className="h-4 w-4" />
              {settings?.response_time || '24h response'}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <UserGroupIcon className="h-4 w-4" />
              Donors & campaign owners
            </span>
          </div>
        </div>
      }
    >
      {isLoading && <MarketingPageLoading title="Loading help articles" />}
      {isError && <MarketingPageError title="Could not load help center" />}

      {topics && (
        <div className="grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <div className="mb-4 flex flex-wrap gap-2">
              {tags.map(tag => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setActiveTag(tag)}
                  className={cn(
                    'rounded-full px-4 py-2 text-sm font-medium transition',
                    tag === activeTag
                      ? 'bg-primary text-white shadow-md shadow-primary/20'
                      : 'border border-gray-200 bg-white text-gray-600 hover:border-primary hover:text-primary dark:border-gray-700 dark:bg-gray-900 dark:text-gray-400',
                  )}
                >
                  {tag}
                </button>
              ))}
            </div>

            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-bold">Browse Topics</h2>
              <span className="text-sm text-gray-500">{filtered.length} topics</span>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {filtered.map(topic => (
                <HelpTopicCard
                  key={topic.slug}
                  topic={topic}
                  onCreateCampaign={openCreateModal}
                  isAuthenticated={isAuthenticated}
                />
              ))}
            </div>

            {filtered.length === 0 && (
              <Card padding="lg" className="text-center">
                <p className="text-gray-500">
                  No topics match your search. Try different keywords or{' '}
                  <Link to="/contact" className="text-primary hover:underline">contact support</Link>.
                </p>
              </Card>
            )}
          </div>

          <aside className="space-y-6">
            <Card padding="lg">
              <h3 className="font-bold">Quick Links</h3>
              <ul className="mt-4 space-y-1">
                {quickLinks.map(link => (
                  <li key={link.to}>
                    <Link
                      to={link.to}
                      className="flex items-start gap-3 rounded-xl px-3 py-3 text-sm transition hover:bg-gray-50 dark:hover:bg-gray-800"
                    >
                      <link.icon className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                      <span>
                        <span className="font-medium text-gray-900 dark:text-white">{link.label}</span>
                        <span className="mt-0.5 block text-xs text-gray-500">{link.desc}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </Card>

            <Card padding="lg" className="border-primary/20 bg-primary/5">
              <h3 className="font-bold">Need personal help?</h3>
              <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                {settings?.response_time || 'Our support team responds within 24 hours on business days.'}
              </p>
              <Link
                to="/contact"
                className="mt-4 inline-flex w-full items-center justify-center rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-dark"
              >
                Contact Support
              </Link>
            </Card>
          </aside>
        </div>
      )}

      <PageCTA
        title="Start Fundraising Today"
        description="Have a cause that needs support? Create your campaign in minutes and reach donors across East Africa."
        primaryLabel={isAuthenticated ? 'Create Campaign' : 'View FAQ'}
        primaryOnClick={isAuthenticated ? openCreateModal : undefined}
        primaryTo={isAuthenticated ? undefined : '/faq'}
        secondaryLabel={isAuthenticated ? 'View FAQ' : 'Explore Campaigns'}
        secondaryTo={isAuthenticated ? '/faq' : '/search'}
      />
    </MarketingPageLayout>
  )
}
