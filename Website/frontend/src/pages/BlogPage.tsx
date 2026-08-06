import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { CalendarIcon, ClockIcon, ArrowRightIcon, NewspaperIcon } from '@heroicons/react/24/outline'
import MarketingPageLayout, { PageCTA } from '@/components/layout/MarketingPageLayout'
import { MarketingPageError, MarketingPageLoading } from '@/components/layout/MarketingPageStates'
import Card from '@/components/ui/Card'
import { useOpenCreateCampaignFromHere } from '@/hooks/useOpenCreateCampaignFromHere'
import { useAuth } from '@/contexts/AuthContext'
import { getBlogPosts } from '@/services/contentService'

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

export default function BlogPage() {
  const openCreateModal = useOpenCreateCampaignFromHere()
  const { isAuthenticated } = useAuth()

  const { data: posts, isLoading, isError } = useQuery({
    queryKey: ['blog-posts-all'],
    queryFn: () => getBlogPosts(),
    staleTime: 5 * 60 * 1000,
  })

  const featured = posts?.find(p => p.featured)
  const rest = posts?.filter(p => !p.featured || p.slug !== featured?.slug) ?? []

  return (
    <MarketingPageLayout
      title="ilacaawi Blog"
      subtitle="Stories of hope, fundraising tips, and community impact from across East Africa."
      seoDescription="Read the ilacaawi blog for crowdfunding tips, success stories, and community impact news from East Africa."
      breadcrumbs={[{ label: 'Blog' }]}
      wide
      heroExtra={
        <div className="flex flex-wrap gap-4 text-sm text-white/90">
          <span className="inline-flex items-center gap-1.5">
            <NewspaperIcon className="h-4 w-4" />
            {posts?.length ?? 0} articles
          </span>
          <span>Impact · Tips · Community · News</span>
        </div>
      }
    >
      {isLoading && <MarketingPageLoading title="Loading blog posts" />}
      {isError && <MarketingPageError title="Could not load blog posts" />}

      {posts && (
        <>
          {featured && (
            <Link to={`/blog/${featured.slug}`} className="group mb-12 block">
              <Card padding="none" hover className="overflow-hidden">
                <div className="grid md:grid-cols-2">
                  <div className="relative aspect-[16/10] md:aspect-auto md:min-h-[280px]">
                    {featured.cover_image ? (
                      <img
                        src={featured.cover_image}
                        alt=""
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="h-full w-full bg-gradient-to-br from-primary/20 to-secondary/20" />
                    )}
                    <span className="absolute left-4 top-4 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-white shadow-lg">
                      Featured
                    </span>
                  </div>
                  <div className="flex flex-col justify-center p-6 sm:p-8 lg:p-10">
                    <h2 className="text-2xl font-bold transition group-hover:text-primary sm:text-3xl">{featured.title}</h2>
                    <p className="mt-3 text-gray-600 dark:text-gray-400">{featured.excerpt}</p>
                    <div className="mt-5 flex flex-wrap items-center gap-4 text-sm text-gray-500">
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarIcon className="h-4 w-4" />
                        {formatDate(featured.published_at)}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <ClockIcon className="h-4 w-4" />
                        {featured.read_time}
                      </span>
                    </div>
                    <span className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-primary">
                      Read article <ArrowRightIcon className="h-4 w-4 transition group-hover:translate-x-1" />
                    </span>
                  </div>
                </div>
              </Card>
            </Link>
          )}

          <h2 className="mb-6 text-xl font-bold">
            Latest Articles
            <span className="ml-2 text-base font-normal text-gray-500">({rest.length})</span>
          </h2>

          {rest.length === 0 ? (
            <Card padding="lg" className="text-center">
              <NewspaperIcon className="mx-auto h-10 w-10 text-gray-300" />
              <p className="mt-3 text-gray-500">No articles yet.</p>
            </Card>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {rest.map(post => (
                <Link key={post.slug} to={`/blog/${post.slug}`} className="group">
                  <Card padding="none" hover className="h-full overflow-hidden">
                    <div className="aspect-[16/10] overflow-hidden">
                      {post.cover_image ? (
                        <img
                          src={post.cover_image}
                          alt=""
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="h-full w-full bg-gradient-to-br from-primary/15 to-secondary/15" />
                      )}
                    </div>
                    <div className="p-5">
                      <h3 className="font-bold leading-snug transition group-hover:text-primary">{post.title}</h3>
                      <p className="mt-2 line-clamp-2 text-sm text-gray-600 dark:text-gray-400">{post.excerpt}</p>
                      <div className="mt-4 flex items-center justify-between text-xs text-gray-500">
                        <span>{formatDate(post.published_at)}</span>
                        <span>{post.read_time}</span>
                      </div>
                    </div>
                  </Card>
                </Link>
              ))}
            </div>
          )}

          <Card padding="lg" className="mt-12 border-primary/20 bg-gradient-to-r from-primary/5 via-white to-secondary/5 text-center dark:from-primary/10 dark:via-gray-900 dark:to-secondary/10">
            <h3 className="text-lg font-bold">Stories worth sharing</h3>
            <p className="mx-auto mt-2 max-w-md text-sm text-gray-600 dark:text-gray-400">
              Every campaign on ilacaawi is a story of community and hope. Start yours or explore active fundraisers.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <Link
                to="/search"
                className="inline-flex rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-dark"
              >
                Explore Campaigns
              </Link>
              <Link
                to="/help"
                className="inline-flex rounded-xl border border-gray-200 px-5 py-2.5 text-sm font-semibold text-gray-700 transition hover:border-primary hover:text-primary dark:border-gray-700 dark:text-gray-300"
              >
                Help Center
              </Link>
            </div>
          </Card>
        </>
      )}

      <PageCTA
        title="Be Part of the Story"
        description="Every campaign on ilacaawi is a story of community, compassion, and hope. Start yours today."
        primaryLabel={isAuthenticated ? 'Start a Campaign' : 'Explore Campaigns'}
        primaryOnClick={isAuthenticated ? openCreateModal : undefined}
        primaryTo={isAuthenticated ? undefined : '/search'}
        secondaryLabel="Explore Campaigns"
        secondaryTo="/search"
      />
    </MarketingPageLayout>
  )
}
