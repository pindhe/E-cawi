import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
  ArrowRightIcon,
  CalendarIcon,
  ChevronRightIcon,
  ClockIcon,
  HomeIcon,
  NewspaperIcon,
} from '@heroicons/react/24/outline'
import SEOHead from '@/components/layout/SEOHead'
import { MarketingPageError, MarketingPageLoading } from '@/components/layout/MarketingPageStates'
import Button from '@/components/ui/Button'
import { useOpenCreateCampaignFromHere } from '@/hooks/useOpenCreateCampaignFromHere'
import { useAuth } from '@/contexts/AuthContext'
import { getBlogPosts } from '@/services/contentService'
import { cn } from '@/lib/utils'
import { HERO_EDUCATION_IMAGE, HERO_FEATURE_IMAGE } from '@/assets/communityImages'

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
  const [selectedCategory, setSelectedCategory] = useState('All')

  const { data: posts, isLoading, isError } = useQuery({
    queryKey: ['blog-posts-all'],
    queryFn: () => getBlogPosts(),
    staleTime: 5 * 60 * 1000,
  })

  const categories = useMemo(() => {
    if (!posts) return ['All']
    return ['All', ...new Set(posts.map(p => p.category))]
  }, [posts])

  const filteredPosts = useMemo(() => {
    if (!posts) return []
    if (selectedCategory === 'All') return posts
    return posts.filter(p => p.category === selectedCategory)
  }, [posts, selectedCategory])

  const featured =
    selectedCategory === 'All'
      ? filteredPosts.find(p => p.featured) ?? filteredPosts[0]
      : filteredPosts[0]

  const rest = featured
    ? filteredPosts.filter(p => p.slug !== featured.slug)
    : filteredPosts

  return (
    <>
      <SEOHead
        title="E-cawi Blog"
        description="Read the E-cawi blog for crowdfunding tips, success stories, and community impact news from East Africa."
      />

      {/* Editorial Header */}
      <section className="border-b border-slate-200/80 bg-[#fafaf9] dark:border-slate-800/80 dark:bg-[#090d16]">
        <div className="mx-auto max-w-7xl px-4 pt-8 pb-12 sm:px-6 sm:pt-12 sm:pb-14 lg:px-8 lg:pt-16 safe-x">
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
            <span className="font-medium text-slate-950 dark:text-white">Blog</span>
          </nav>

          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary sm:text-sm">
                Community Journal · Stories &amp; Guides
              </p>
              <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-slate-950 dark:text-white sm:text-5xl lg:leading-[1.08]">
                Stories of Hope, Tips &amp; Local Impact
              </h1>
              <p className="mt-4 text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg">
                Practical fundraising strategies, ZAAD &amp; eDahab giving guides, and verified outcomes from across East Africa.
              </p>
            </div>

            {posts && (
              <div className="flex items-center gap-2 text-xs font-medium text-slate-500 tabular-nums dark:text-slate-400 sm:text-sm shrink-0">
                <NewspaperIcon className="h-4 w-4 text-primary" />
                <span>{posts.length} published stories</span>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-12 sm:py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 safe-x">
          {isLoading && <MarketingPageLoading title="Loading blog posts" />}
          {isError && <MarketingPageError title="Could not load blog posts" />}

          {posts && (
            <>
              {/* Category Tabs */}
              <div
                role="tablist"
                aria-label="Filter articles by category"
                className="no-scrollbar mb-8 flex items-center gap-2 overflow-x-auto pb-1"
              >
                {categories.map(cat => {
                  const active = selectedCategory === cat
                  return (
                    <button
                      key={cat}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setSelectedCategory(cat)}
                      className={cn(
                        'min-h-11 shrink-0 whitespace-nowrap rounded-lg border px-4 py-2 text-sm font-medium transition-colors',
                        active
                          ? 'border-slate-950 bg-slate-950 text-white dark:border-white dark:bg-white dark:text-slate-950'
                          : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-950 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-slate-700 dark:hover:text-white',
                      )}
                    >
                      {cat}
                    </button>
                  )
                })}
              </div>

              {/* Featured Article */}
              {featured && (
                <Link to={`/blog/${featured.slug}`} className="group mb-12 block">
                  <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white transition-all duration-300 hover:border-slate-300 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900/70">
                    <div className="grid grid-cols-1 lg:grid-cols-12">
                      <div className="relative aspect-[16/10] overflow-hidden bg-slate-100 dark:bg-slate-800 lg:col-span-6 lg:aspect-auto lg:min-h-[320px]">
                        <img
                          src={featured.cover_image || HERO_FEATURE_IMAGE}
                          alt={featured.title}
                          onError={e => {
                            e.currentTarget.src = HERO_FEATURE_IMAGE
                          }}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      </div>

                      <div className="flex flex-col justify-center p-6 sm:p-8 lg:col-span-6 lg:p-10">
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold uppercase tracking-[0.12em] text-primary">
                          <span>{featured.category}</span>
                          {featured.featured && (
                            <>
                              <span aria-hidden>·</span>
                              <span className="text-secondary">Featured Story</span>
                            </>
                          )}
                        </div>

                        <h2 className="mt-3 font-display text-2xl font-extrabold tracking-tight text-slate-950 transition-colors group-hover:text-primary dark:text-white sm:text-3xl">
                          {featured.title}
                        </h2>
                        <p className="mt-3 text-base leading-relaxed text-slate-600 dark:text-slate-300">
                          {featured.excerpt}
                        </p>

                        <div className="mt-6 flex flex-wrap items-center gap-4 text-xs font-medium text-slate-500 dark:text-slate-400 sm:text-sm">
                          <span className="inline-flex items-center gap-1.5">
                            <CalendarIcon className="h-4 w-4" />
                            <span>{formatDate(featured.published_at)}</span>
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <ClockIcon className="h-4 w-4" />
                            <span>{featured.read_time}</span>
                          </span>
                        </div>

                        <div className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
                          <span>Read full article</span>
                          <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                        </div>
                      </div>
                    </div>
                  </article>
                </Link>
              )}

              {/* Remaining Articles Grid */}
              {rest.length > 0 && (
                <div>
                  <div className="mb-6 flex items-baseline justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
                    <h2 className="font-display text-xl font-bold text-slate-950 dark:text-white">
                      Latest Articles
                    </h2>
                    <span className="text-xs font-semibold text-slate-500 tabular-nums dark:text-slate-400">
                      {rest.length} more
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {rest.map(post => (
                      <Link key={post.slug} to={`/blog/${post.slug}`} className="group">
                        <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition-all duration-200 hover:border-slate-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900/70">
                          <div className="aspect-[16/10] overflow-hidden bg-slate-100 dark:bg-slate-800">
                            <img
                              src={post.cover_image || HERO_EDUCATION_IMAGE}
                              alt={post.title}
                              onError={e => {
                                e.currentTarget.src = HERO_EDUCATION_IMAGE
                              }}
                              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                              loading="lazy"
                            />
                          </div>

                          <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
                            <div>
                              <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-primary">
                                {post.category}
                              </span>
                              <h3 className="mt-2 font-display text-lg font-bold leading-snug text-slate-950 transition-colors group-hover:text-primary dark:text-white">
                                {post.title}
                              </h3>
                              <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                                {post.excerpt}
                              </p>
                            </div>

                            <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                              <span>{formatDate(post.published_at)}</span>
                              <span>{post.read_time}</span>
                            </div>
                          </div>
                        </article>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {filteredPosts.length === 0 && (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 px-6 py-12 text-center dark:border-slate-700 dark:bg-slate-900/40">
                  <NewspaperIcon className="mx-auto h-10 w-10 text-slate-400" />
                  <p className="mt-3 font-display text-base font-bold text-slate-900 dark:text-white">
                    No articles in this category yet
                  </p>
                  <Button size="sm" variant="outline" className="mt-4" onClick={() => setSelectedCategory('All')}>
                    Show all articles
                  </Button>
                </div>
              )}
            </>
          )}

          {/* Closing CTA */}
          <div className="mt-16 flex flex-col justify-between gap-6 rounded-2xl border border-slate-800 bg-slate-950 px-6 py-10 text-white sm:px-10 sm:py-12 lg:flex-row lg:items-center">
            <div className="max-w-xl">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
                Community Impact
              </p>
              <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                Be Part of the Next Story on E-cawi
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-300 sm:text-base">
                Start a verified campaign for a family or community project, or support an urgent cause today.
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
