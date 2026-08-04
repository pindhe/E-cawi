import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  RocketLaunchIcon, MegaphoneIcon, HeartIcon, Cog6ToothIcon,
  CreditCardIcon, ShieldCheckIcon, MagnifyingGlassIcon,
  ChatBubbleLeftRightIcon, DocumentTextIcon,
} from '@heroicons/react/24/outline'
import MarketingPageLayout, { PageCTA } from '@/components/layout/MarketingPageLayout'
import Card from '@/components/ui/Card'

const helpTopics = [
  {
    icon: RocketLaunchIcon,
    title: 'Getting Started',
    description: 'Create your account, verify your email, and explore the platform.',
    href: '/faq',
    tag: 'Beginner',
  },
  {
    icon: MegaphoneIcon,
    title: 'Creating Campaigns',
    description: 'Write your story, set a goal, upload documents, and submit for review.',
    href: '/campaigns/create',
    tag: 'Campaign Owner',
  },
  {
    icon: HeartIcon,
    title: 'Making Donations',
    description: 'Browse campaigns, choose an amount, and pay with ZAAD, eDahab, or bank.',
    href: '/search',
    tag: 'Donor',
  },
  {
    icon: CreditCardIcon,
    title: 'Payment Methods',
    description: 'Learn about ZAAD, eDahab, Premier Wallet, and bank transfer options.',
    href: '/faq#donations',
    tag: 'Payments',
  },
  {
    icon: ShieldCheckIcon,
    title: 'Verification Process',
    description: 'Understand how we review and verify campaigns for donor trust.',
    href: '/faq#campaigns',
    tag: 'Trust & Safety',
  },
  {
    icon: Cog6ToothIcon,
    title: 'Account Settings',
    description: 'Update your profile, password, notification preferences, and more.',
    href: '/dashboard/settings',
    tag: 'Account',
  },
]

const quickLinks = [
  { label: 'FAQ', to: '/faq', icon: DocumentTextIcon },
  { label: 'Contact Support', to: '/contact', icon: ChatBubbleLeftRightIcon },
  { label: 'Privacy Policy', to: '/privacy', icon: ShieldCheckIcon },
  { label: 'Terms of Service', to: '/terms', icon: DocumentTextIcon },
]

export default function HelpPage() {
  const [query, setQuery] = useState('')

  const filtered = helpTopics.filter(
    t => t.title.toLowerCase().includes(query.toLowerCase())
      || t.description.toLowerCase().includes(query.toLowerCase()),
  )

  return (
    <MarketingPageLayout
      title="Help Center"
      subtitle="Guides, resources, and support to help you get the most out of Caawi — whether you're donating or fundraising."
      seoDescription="Caawi Help Center — guides for creating campaigns, making donations, payments, and account settings."
      breadcrumbs={[{ label: 'Help Center' }]}
      wide
      heroExtra={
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
      }
    >
      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <h2 className="mb-6 text-xl font-bold">Browse Topics</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {filtered.map(topic => (
              <Link key={topic.title} to={topic.href}>
                <Card hover padding="lg" className="h-full">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                      <topic.icon className="h-5 w-5 text-primary" />
                    </div>
                    <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-gray-500 dark:bg-gray-800">
                      {topic.tag}
                    </span>
                  </div>
                  <h3 className="mt-4 font-bold">{topic.title}</h3>
                  <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">{topic.description}</p>
                  <span className="mt-4 inline-block text-sm font-semibold text-primary">Learn more →</span>
                </Card>
              </Link>
            ))}
          </div>
          {filtered.length === 0 && (
            <p className="py-8 text-center text-gray-500">No topics match your search. Try different keywords or contact support.</p>
          )}
        </div>

        <aside className="space-y-6">
          <Card padding="lg">
            <h3 className="font-bold">Quick Links</h3>
            <ul className="mt-4 space-y-2">
              {quickLinks.map(link => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-gray-600 transition hover:bg-gray-50 hover:text-primary dark:text-gray-400 dark:hover:bg-gray-800"
                  >
                    <link.icon className="h-4 w-4 text-primary" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </Card>

          <Card padding="lg" className="border-primary/20 bg-primary/5">
            <h3 className="font-bold">Need personal help?</h3>
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
              Our support team responds within 24 hours on business days.
            </p>
            <Link
              to="/contact"
              className="mt-4 inline-flex w-full items-center justify-center rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-dark"
            >
              Contact Support
            </Link>
          </Card>

          <Card padding="lg">
            <h3 className="font-bold">Support Hours</h3>
            <ul className="mt-3 space-y-2 text-sm text-gray-600 dark:text-gray-400">
              <li className="flex justify-between"><span>Sat – Thu</span><span>8:00 AM – 6:00 PM</span></li>
              <li className="flex justify-between"><span>Friday</span><span>Closed</span></li>
              <li className="flex justify-between"><span>Email</span><span className="text-primary">support@caawi.so</span></li>
            </ul>
          </Card>
        </aside>
      </div>

      <PageCTA
        title="Start Fundraising Today"
        description="Have a cause that needs support? Create your campaign in minutes and reach donors across Somaliland."
        primaryLabel="Create Campaign"
        primaryTo="/campaigns/create"
        secondaryLabel="View FAQ"
        secondaryTo="/faq"
      />
    </MarketingPageLayout>
  )
}
