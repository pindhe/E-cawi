import { Link } from 'react-router-dom'
import { CalendarIcon, ClockIcon, ArrowRightIcon } from '@heroicons/react/24/outline'
import MarketingPageLayout, { PageCTA } from '@/components/layout/MarketingPageLayout'
import Card from '@/components/ui/Card'
import { cn } from '@/lib/utils'

const categories = ['All', 'Community', 'Tips', 'Impact', 'News']

const posts = [
  {
    slug: 'crowdfunding-changing-somaliland',
    title: 'How Crowdfunding is Changing Somaliland',
    excerpt: 'From medical emergencies to school rebuilds, discover how community fundraising is transforming lives across Hargeisa, Burao, Berbera, and beyond.',
    date: '2026-03-01',
    readTime: '5 min read',
    category: 'Impact',
    featured: true,
    image: 'https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?w=800&q=80&auto=format&fit=crop',
  },
  {
    slug: 'successful-campaign-tips',
    title: '7 Tips for a Successful Campaign',
    excerpt: 'Learn proven strategies for writing compelling stories, setting realistic goals, and keeping donors engaged throughout your fundraiser.',
    date: '2026-02-15',
    readTime: '4 min read',
    category: 'Tips',
    featured: false,
    image: 'https://images.unsplash.com/photo-1532629345422-7515f3d4bb93?w=800&q=80&auto=format&fit=crop',
  },
  {
    slug: 'meet-top-donors',
    title: 'Meet Our Top Donors of 2026',
    excerpt: 'Celebrating the generous individuals and families who have made the biggest impact in our community this year.',
    date: '2026-02-01',
    readTime: '3 min read',
    category: 'Community',
    featured: false,
    image: 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?w=800&q=80&auto=format&fit=crop',
  },
  {
    slug: 'zaad-edahab-integration',
    title: 'Donating with ZAAD & eDahab: A Complete Guide',
    excerpt: 'Step-by-step instructions for making secure mobile money donations on Caawi using Somaliland\'s most popular payment services.',
    date: '2026-01-20',
    readTime: '6 min read',
    category: 'News',
    featured: false,
    image: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=800&q=80&auto=format&fit=crop',
  },
]

export default function BlogPage() {
  const featured = posts.find(p => p.featured)!
  const rest = posts.filter(p => !p.featured)

  return (
    <MarketingPageLayout
      title="Caawi Blog"
      subtitle="Stories of hope, fundraising tips, and community impact from across Somaliland."
      seoDescription="Read the Caawi blog for crowdfunding tips, success stories, and community impact news from Somaliland."
      breadcrumbs={[{ label: 'Blog' }]}
      wide
    >
      <div className="mb-8 flex flex-wrap gap-2">
        {categories.map(cat => (
          <button
            key={cat}
            type="button"
            className={cn(
              'rounded-full px-4 py-2 text-sm font-medium transition',
              cat === 'All'
                ? 'bg-primary text-white shadow-md shadow-primary/20'
                : 'border border-gray-200 bg-white text-gray-600 hover:border-primary hover:text-primary dark:border-gray-700 dark:bg-gray-900 dark:text-gray-400',
            )}
          >
            {cat}
          </button>
        ))}
      </div>

      <Link to={`/blog/${featured.slug}`} className="group mb-12 block">
        <Card padding="none" hover className="overflow-hidden">
          <div className="grid md:grid-cols-2">
            <div className="relative aspect-[16/10] md:aspect-auto md:min-h-[280px]">
              <img
                src={featured.image}
                alt=""
                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
              />
              <span className="absolute left-4 top-4 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-white">
                Featured
              </span>
            </div>
            <div className="flex flex-col justify-center p-6 sm:p-8 lg:p-10">
              <span className="text-xs font-semibold uppercase tracking-wider text-primary">{featured.category}</span>
              <h2 className="mt-2 text-2xl font-bold transition group-hover:text-primary sm:text-3xl">{featured.title}</h2>
              <p className="mt-3 text-gray-600 dark:text-gray-400">{featured.excerpt}</p>
              <div className="mt-5 flex flex-wrap items-center gap-4 text-sm text-gray-500">
                <span className="inline-flex items-center gap-1.5"><CalendarIcon className="h-4 w-4" />{featured.date}</span>
                <span className="inline-flex items-center gap-1.5"><ClockIcon className="h-4 w-4" />{featured.readTime}</span>
              </div>
              <span className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-primary">
                Read article <ArrowRightIcon className="h-4 w-4 transition group-hover:translate-x-1" />
              </span>
            </div>
          </div>
        </Card>
      </Link>

      <h2 className="mb-6 text-xl font-bold">Latest Articles</h2>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {rest.map(post => (
          <Link key={post.slug} to={`/blog/${post.slug}`} className="group">
            <Card padding="none" hover className="h-full overflow-hidden">
              <div className="aspect-[16/10] overflow-hidden">
                <img
                  src={post.image}
                  alt=""
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
              </div>
              <div className="p-5">
                <span className="text-xs font-semibold uppercase tracking-wider text-primary">{post.category}</span>
                <h3 className="mt-2 font-bold leading-snug transition group-hover:text-primary">{post.title}</h3>
                <p className="mt-2 line-clamp-2 text-sm text-gray-600 dark:text-gray-400">{post.excerpt}</p>
                <div className="mt-4 flex items-center justify-between text-xs text-gray-500">
                  <span>{post.date}</span>
                  <span>{post.readTime}</span>
                </div>
              </div>
            </Card>
          </Link>
        ))}
      </div>

      <PageCTA
        title="Be Part of the Story"
        description="Every campaign on Caawi is a story of community, compassion, and hope. Start yours today."
        primaryLabel="Start a Campaign"
        primaryTo="/campaigns/create"
        secondaryLabel="Explore Campaigns"
        secondaryTo="/search"
      />
    </MarketingPageLayout>
  )
}
