import { Link } from 'react-router-dom'
import SEOHead from '@/components/layout/SEOHead'
import Card from '@/components/ui/Card'

const topics = [
  { title: 'Getting Started', href: '/faq' },
  { title: 'Creating Campaigns', href: '/campaigns/create' },
  { title: 'Making Donations', href: '/search' },
  { title: 'Account Settings', href: '/dashboard/settings' },
  { title: 'Payment Methods', href: '/faq' },
  { title: 'Verification Process', href: '/faq' },
]

export default function HelpPage() {
  return (
    <>
      <SEOHead title="Help Center" />
      <div className="max-w-4xl mx-auto px-4 py-12">
        <h1 className="text-3xl font-bold mb-8">Help Center</h1>
        <Card>
          <p className="mb-6">Need help? Browse our resources or contact support.</p>
          <div className="grid sm:grid-cols-2 gap-4">
            {topics.map(topic => (
              <Link
                key={topic.title}
                to={topic.href}
                className="p-4 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-primary cursor-pointer transition-colors block"
              >
                <h3 className="font-semibold">{topic.title}</h3>
                <p className="text-sm text-gray-500 mt-1">Learn more about {topic.title.toLowerCase()}</p>
              </Link>
            ))}
          </div>
        </Card>
      </div>
    </>
  )
}
