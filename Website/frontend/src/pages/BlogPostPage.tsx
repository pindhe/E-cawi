import { Link, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CalendarIcon,
  ChevronRightIcon,
  ClockIcon,
  HomeIcon,
  NewspaperIcon,
} from '@heroicons/react/24/outline'
import SEOHead from '@/components/layout/SEOHead'
import { MarketingPageLoading } from '@/components/layout/MarketingPageStates'
import Button from '@/components/ui/Button'
import { getBlogPost, getBlogPosts } from '@/services/contentService'
import { HERO_FEATURE_IMAGE } from '@/assets/communityImages'

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

export default function BlogPostPage() {
  const { slug } = useParams<{ slug: string }>()

  const { data: post, isLoading, isError } = useQuery({
    queryKey: ['blog-post', slug],
    queryFn: () => getBlogPost(slug!),
    enabled: !!slug,
    staleTime: 5 * 60 * 1000,
  })

  const { data: allPosts = [] } = useQuery({
    queryKey: ['blog-posts-all'],
    queryFn: () => getBlogPosts(),
    staleTime: 5 * 60 * 1000,
  })

  const relatedPosts = allPosts.filter(item => item.slug !== slug).slice(0, 3)

  if (isLoading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 safe-x">
        <MarketingPageLoading title="Loading article" />
      </div>
    )
  }

  if (isError || !post) {
    return (
      <>
        <SEOHead title="Article Not Found" />
        <section className="py-16 sm:py-24">
          <div className="mx-auto max-w-lg px-4 text-center">
            <div className="rounded-2xl border border-slate-200 bg-white p-8 dark:border-slate-800 dark:bg-slate-900">
              <NewspaperIcon className="mx-auto h-12 w-12 text-slate-300 dark:text-slate-600" />
              <h1 className="mt-4 font-display text-2xl font-bold text-slate-950 dark:text-white">
                Article not found
              </h1>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                This blog post may have been removed or the link is incorrect.
              </p>
              <Link
                to="/blog"
                className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
              >
                <ArrowLeftIcon className="h-4 w-4" />
                <span>Back to Blog</span>
              </Link>
            </div>
          </div>
        </section>
      </>
    )
  }

  return (
    <>
      <SEOHead title={post.title} description={post.excerpt} />

      {/* Editorial Header */}
      <section className="border-b border-slate-200/80 bg-[#fafaf9] dark:border-slate-800/80 dark:bg-[#090d16]">
        <div className="mx-auto max-w-7xl px-4 pt-8 pb-10 sm:px-6 sm:pt-12 sm:pb-12 lg:px-8 safe-x">
          <nav
            aria-label="Breadcrumb"
            className="mb-6 flex flex-wrap items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400"
          >
            <Link
              to="/"
              className="inline-flex items-center gap-1 transition-colors hover:text-slate-950 dark:hover:text-white"
            >
              <HomeIcon className="h-4 w-4" />
              <span>Home</span>
            </Link>
            <ChevronRightIcon className="h-3.5 w-3.5 opacity-60" />
            <Link to="/blog" className="transition-colors hover:text-slate-950 dark:hover:text-white">
              Blog
            </Link>
            <ChevronRightIcon className="h-3.5 w-3.5 opacity-60" />
            <span className="font-medium text-slate-950 dark:text-white line-clamp-1">{post.title}</span>
          </nav>

          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
            {post.category} · Community Story
          </p>
          <h1 className="mt-2 max-w-4xl font-display text-3xl font-extrabold tracking-tight text-slate-950 dark:text-white sm:text-4xl lg:text-5xl lg:leading-[1.1]">
            {post.title}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg">
            {post.excerpt}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-4 text-xs font-medium text-slate-500 dark:text-slate-400 sm:text-sm">
            <span className="inline-flex items-center gap-1.5">
              <CalendarIcon className="h-4 w-4 text-primary" />
              <span>{formatDate(post.published_at)}</span>
            </span>
            <span aria-hidden>·</span>
            <span className="inline-flex items-center gap-1.5">
              <ClockIcon className="h-4 w-4 text-primary" />
              <span>{post.read_time}</span>
            </span>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-10 sm:py-14 lg:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 safe-x">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
            <article className="lg:col-span-8">
              <div className="mb-8 overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800">
                <img
                  src={post.cover_image || HERO_FEATURE_IMAGE}
                  alt={post.title}
                  onError={e => {
                    e.currentTarget.src = HERO_FEATURE_IMAGE
                  }}
                  className="aspect-[16/9] w-full object-cover"
                />
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900/70 sm:p-8">
                <div className="space-y-5 text-base leading-relaxed text-slate-700 dark:text-slate-300 sm:text-lg sm:leading-relaxed">
                  {post.content_paragraphs.map((paragraph, i) => (
                    <p key={i}>{paragraph}</p>
                  ))}
                </div>
              </div>

              <div className="mt-8 flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-[#fafaf9] p-6 dark:border-slate-800 dark:bg-slate-900/50 sm:flex-row sm:items-center">
                <div>
                  <h2 className="font-display text-base font-bold text-slate-950 dark:text-white">
                    Inspired to help?
                  </h2>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                    Browse verified campaigns making an impact today.
                  </p>
                </div>
                <Link to="/search" className="shrink-0">
                  <Button size="sm">
                    <span>Explore Campaigns</span>
                    <ArrowRightIcon className="h-4 w-4" />
                  </Button>
                </Link>
              </div>

              <div className="mt-8">
                <Link
                  to="/blog"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:text-primary-dark"
                >
                  <ArrowLeftIcon className="h-4 w-4" />
                  <span>Back to all articles</span>
                </Link>
              </div>
            </article>

            {/* Related Stories Sidebar */}
            <aside className="lg:col-span-4">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900/70">
                <h2 className="font-display text-base font-bold text-slate-950 dark:text-white">
                  More From the Blog
                </h2>
                <ul className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
                  {relatedPosts.map(item => (
                    <li key={item.slug} className="py-4 first:pt-0 last:pb-0">
                      <Link to={`/blog/${item.slug}`} className="group block">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-primary">
                          {item.category}
                        </span>
                        <div className="mt-1 flex items-center justify-between gap-2 font-display text-sm font-bold text-slate-900 transition-colors group-hover:text-primary dark:text-white">
                          <span>{item.title}</span>
                          <ArrowRightIcon className="h-3.5 w-3.5 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
                        </div>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                          {formatDate(item.published_at)} · {item.read_time}
                        </p>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  )
}
