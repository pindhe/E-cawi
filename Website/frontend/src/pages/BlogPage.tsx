import SEOHead from '@/components/layout/SEOHead'
import Card from '@/components/ui/Card'

const posts = [
  { title: 'How Crowdfunding is Changing Somaliland', date: '2026-03-01', excerpt: 'Discover how community fundraising is making a difference across Somaliland.' },
  { title: 'Tips for a Successful Campaign', date: '2026-02-15', excerpt: 'Learn the best practices for creating campaigns that reach their goals.' },
  { title: 'Meet Our Top Donors', date: '2026-02-01', excerpt: 'Celebrating the generous individuals making a difference in our community.' },
]

export default function BlogPage() {
  return (
    <>
      <SEOHead title="Blog" />
      <div className="max-w-4xl mx-auto px-4 py-12">
        <h1 className="text-3xl font-bold mb-8">Blog</h1>
        <Card>
          <div className="space-y-6">
            {posts.map(p => (
              <article key={p.title} className="border-b border-gray-200 dark:border-gray-700 pb-6 last:border-0">
                <h2 className="text-xl font-bold hover:text-primary cursor-pointer">{p.title}</h2>
                <p className="text-sm text-gray-500 mt-1">{p.date}</p>
                <p className="mt-2 text-gray-600 dark:text-gray-400">{p.excerpt}</p>
              </article>
            ))}
          </div>
        </Card>
      </div>
    </>
  )
}
