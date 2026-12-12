import { Link, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  ChevronRightIcon,
  DocumentTextIcon,
  EnvelopeIcon,
  HomeIcon,
} from '@heroicons/react/24/outline'
import SEOHead from '@/components/layout/SEOHead'
import { MarketingPageLoading } from '@/components/layout/MarketingPageStates'
import Button from '@/components/ui/Button'
import { getHelpArticle, getHelpArticles, getSiteSettings } from '@/services/contentService'

export default function HelpArticlePage() {
  const { slug } = useParams<{ slug: string }>()

  const { data: article, isLoading, isError } = useQuery({
    queryKey: ['help-article', slug],
    queryFn: () => getHelpArticle(slug!),
    enabled: !!slug,
    staleTime: 10 * 60 * 1000,
  })

  const { data: allArticles = [] } = useQuery({
    queryKey: ['help-articles'],
    queryFn: getHelpArticles,
    staleTime: 10 * 60 * 1000,
  })

  const { data: settings } = useQuery({
    queryKey: ['site-settings'],
    queryFn: getSiteSettings,
    staleTime: 10 * 60 * 1000,
  })

  const relatedArticles = allArticles.filter(item => item.slug !== slug).slice(0, 4)
  const supportEmail = settings?.support_email || 'support@e-cawi.so'

  if (isLoading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 safe-x">
        <MarketingPageLoading title="Loading help guide" />
      </div>
    )
  }

  if (isError || !article) {
    return (
      <>
        <SEOHead title="Guide Not Found" />
        <section className="py-16 sm:py-24">
          <div className="mx-auto max-w-lg px-4 text-center">
            <div className="rounded-2xl border border-slate-200 bg-white p-8 dark:border-slate-800 dark:bg-slate-900">
              <DocumentTextIcon className="mx-auto h-12 w-12 text-slate-300 dark:text-slate-600" />
              <h1 className="mt-4 font-display text-2xl font-bold text-slate-950 dark:text-white">
                Guide not found
              </h1>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                This help article may have been moved or removed.
              </p>
              <Link
                to="/help"
                className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
              >
                <ArrowLeftIcon className="h-4 w-4" />
                <span>Back to Help Center</span>
              </Link>
            </div>
          </div>
        </section>
      </>
    )
  }

  const paragraphs = article.body
    ? article.body.split(/\n\n+/).filter(Boolean)
    : [article.summary]

  return (
    <>
      <SEOHead title={article.title} description={article.summary} />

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
            <Link to="/help" className="transition-colors hover:text-slate-950 dark:hover:text-white">
              Help Center
            </Link>
            <ChevronRightIcon className="h-3.5 w-3.5 opacity-60" />
            <span className="font-medium text-slate-950 dark:text-white">{article.title}</span>
          </nav>

          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
            {article.tag} · Help Guide
          </p>
          <h1 className="mt-2 max-w-3xl font-display text-3xl font-extrabold tracking-tight text-slate-950 dark:text-white sm:text-4xl">
            {article.title}
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg">
            {article.summary}
          </p>
        </div>
      </section>

      {/* Main Article & Related Guides */}
      <section className="py-10 sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 safe-x">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
            <article className="lg:col-span-8">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900/70 sm:p-8">
                <div className="space-y-5 text-base leading-relaxed text-slate-700 dark:text-slate-300">
                  {paragraphs.map((paragraph, i) => (
                    <p key={i} className="whitespace-pre-line">
                      {paragraph}
                    </p>
                  ))}
                </div>
              </div>

              <div className="mt-8 flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-[#fafaf9] p-6 dark:border-slate-800 dark:bg-slate-900/50 sm:flex-row sm:items-center">
                <div>
                  <h2 className="font-display text-base font-bold text-slate-950 dark:text-white">
                    Still need assistance?
                  </h2>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                    Browse our FAQ or email our support team directly.
                  </p>
                </div>
                <div className="flex flex-wrap gap-3 shrink-0">
                  <Link to="/faq">
                    <Button size="sm" variant="outline">View FAQ</Button>
                  </Link>
                  <a href={`mailto:${supportEmail}`}>
                    <Button size="sm">
                      <EnvelopeIcon className="h-4 w-4" />
                      <span>Email Support</span>
                    </Button>
                  </a>
                </div>
              </div>

              <div className="mt-8">
                <Link
                  to="/help"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:text-primary-dark"
                >
                  <ArrowLeftIcon className="h-4 w-4" />
                  <span>Back to all help guides</span>
                </Link>
              </div>
            </article>

            {/* Related Guides Sidebar */}
            <aside className="lg:col-span-4">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900/70">
                <h2 className="font-display text-base font-bold text-slate-950 dark:text-white">
                  More Help Guides
                </h2>
                <ul className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
                  {relatedArticles.map(item => (
                    <li key={item.slug} className="py-3.5 first:pt-0 last:pb-0">
                      <Link to={`/help/${item.slug}`} className="group block">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-primary">
                          {item.tag}
                        </span>
                        <div className="mt-1 flex items-center justify-between gap-2 font-display text-sm font-bold text-slate-900 transition-colors group-hover:text-primary dark:text-white">
                          <span>{item.title}</span>
                          <ArrowRightIcon className="h-3.5 w-3.5 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
                        </div>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                          {item.summary}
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
