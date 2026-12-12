import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
  ArrowRightIcon,
  CalendarIcon,
  ChevronRightIcon,
  DocumentTextIcon,
  HomeIcon,
  ShieldCheckIcon,
} from '@heroicons/react/24/outline'
import SEOHead from '@/components/layout/SEOHead'
import { MarketingPageError, MarketingPageLoading } from '@/components/layout/MarketingPageStates'
import { getLegalPage } from '@/services/contentService'

function formatUpdated(dateStr: string | null) {
  if (!dateStr) return 'March 1, 2026'
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

export default function PrivacyPage() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ['legal', 'privacy'],
    queryFn: () => getLegalPage('privacy'),
    staleTime: 30 * 60 * 1000,
  })

  const lastUpdated = formatUpdated(data?.last_updated ?? null)

  return (
    <>
      <SEOHead
        title="Privacy Policy"
        description="E-cawi Privacy Policy — how we collect, use, and protect your personal data on our crowdfunding platform."
      />

      {/* Editorial Legal Header */}
      <section className="border-b border-slate-200/80 bg-[#fafaf9] dark:border-slate-800/80 dark:bg-[#090d16]">
        <div className="mx-auto max-w-7xl px-4 pt-8 pb-10 sm:px-6 sm:pt-12 sm:pb-12 lg:px-8 safe-x">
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
            <span className="font-medium text-slate-950 dark:text-white">Privacy Policy</span>
          </nav>

          <div className="max-w-3xl">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-primary sm:text-sm">
              <ShieldCheckIcon className="h-4 w-4" />
              <span>Trust &amp; Legal</span>
            </p>
            <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-slate-950 dark:text-white sm:text-5xl">
              Privacy Policy
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg">
              Your privacy matters to us. This policy explains how E-cawi collects, safeguards, and uses personal information across our platform.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium text-slate-500 dark:text-slate-400 sm:text-sm">
              <span className="inline-flex items-center gap-1.5">
                <CalendarIcon className="h-4 w-4 text-primary" />
                <span>Last updated: {lastUpdated}</span>
              </span>
              {data && (
                <>
                  <span aria-hidden>·</span>
                  <span className="tabular-nums">{data.sections.length} sections</span>
                </>
              )}
              <span aria-hidden>·</span>
              <span>privacy@e-cawi.so</span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Document */}
      <section className="py-10 sm:py-14 lg:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 safe-x">
          {isLoading && <MarketingPageLoading title="Loading privacy policy" />}
          {isError && <MarketingPageError title="Could not load privacy policy" />}

          {data && (
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
              <aside className="lg:col-span-4">
                <div className="sticky top-24 space-y-5">
                  <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900/70 sm:p-6">
                    <p className="font-display text-xs font-bold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                      On This Page
                    </p>
                    <nav aria-label="Privacy policy sections" className="mt-4 space-y-1">
                      {data.sections.map((section, idx) => (
                        <a
                          key={section.id}
                          href={`#${section.id}`}
                          className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-slate-800/70 dark:hover:text-white"
                        >
                          <span className="font-display text-xs font-bold tabular-nums text-primary">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          <span className="truncate">{section.title}</span>
                        </a>
                      ))}
                    </nav>
                  </div>

                  <div className="rounded-2xl border border-slate-200 bg-[#fafaf9] p-5 dark:border-slate-800 dark:bg-slate-900/50">
                    <div className="flex items-center gap-2 font-display text-sm font-bold text-slate-950 dark:text-white">
                      <DocumentTextIcon className="h-4 w-4 text-primary" />
                      <span>Related Documents</span>
                    </div>
                    <div className="mt-3 space-y-2 text-sm">
                      <Link
                        to="/terms"
                        className="flex items-center justify-between text-slate-600 transition-colors hover:text-primary dark:text-slate-300"
                      >
                        <span>Terms of Service</span>
                        <ArrowRightIcon className="h-3.5 w-3.5" />
                      </Link>
                      <Link
                        to="/help"
                        className="flex items-center justify-between text-slate-600 transition-colors hover:text-primary dark:text-slate-300"
                      >
                        <span>Help Center</span>
                        <ArrowRightIcon className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              </aside>

              <div className="space-y-6 lg:col-span-8">
                {data.sections.map((section, idx) => (
                  <article
                    key={section.id}
                    id={section.id}
                    className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900/70 sm:p-8"
                  >
                    <div className="flex items-baseline gap-3">
                      <span className="font-display text-sm font-extrabold tabular-nums text-primary">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <h2 className="font-display text-xl font-bold text-slate-950 dark:text-white">
                        {section.title}
                      </h2>
                    </div>
                    <div
                      className="prose prose-slate mt-4 max-w-none dark:prose-invert prose-p:leading-relaxed prose-p:text-slate-600 dark:prose-p:text-slate-300 prose-li:text-slate-600 dark:prose-li:text-slate-300"
                      dangerouslySetInnerHTML={{ __html: section.content }}
                    />
                  </article>
                ))}

                <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-[#fafaf9] p-6 dark:border-slate-800 dark:bg-slate-900/50 sm:flex-row sm:items-center">
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    Questions about your data or privacy rights?
                  </p>
                  <Link
                    to="/help"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:text-primary-dark shrink-0"
                  >
                    <span>Visit our Help Center</span>
                    <ArrowRightIcon className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  )
}
