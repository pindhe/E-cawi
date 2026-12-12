import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
  ArrowRightIcon,
  ChevronRightIcon,
  HomeIcon,
  MagnifyingGlassIcon,
  QuestionMarkCircleIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline'
import SEOHead from '@/components/layout/SEOHead'
import { MarketingPageError, MarketingPageLoading } from '@/components/layout/MarketingPageStates'
import Accordion from '@/components/ui/Accordion'
import Button from '@/components/ui/Button'
import { cn } from '@/lib/utils'
import { getFAQ } from '@/services/contentService'

export default function FAQPage() {
  const [query, setQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string>('all')

  const { data: categories, isLoading, isError } = useQuery({
    queryKey: ['faq'],
    queryFn: getFAQ,
    staleTime: 10 * 60 * 1000,
  })

  const totalQuestions = categories?.reduce((sum, cat) => sum + cat.items.length, 0) ?? 0

  const filteredCategories = useMemo(() => {
    if (!categories) return []
    const q = query.trim().toLowerCase()

    return categories
      .filter(cat => selectedCategory === 'all' || cat.id === selectedCategory)
      .map(cat => ({
        ...cat,
        items: q
          ? cat.items.filter(
              item =>
                item.question.toLowerCase().includes(q) ||
                item.answer.toLowerCase().includes(q),
            )
          : cat.items,
      }))
      .filter(cat => cat.items.length > 0)
  }, [categories, query, selectedCategory])

  return (
    <>
      <SEOHead
        title="FAQ"
        description="Answers to common questions about E-cawi crowdfunding — campaigns, donations, verification, and payments."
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
            <span className="font-medium text-slate-950 dark:text-white">FAQ</span>
          </nav>

          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary sm:text-sm">
              Frequently Asked Questions
            </p>
            <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-slate-950 dark:text-white sm:text-5xl lg:leading-[1.08]">
              Clear Answers on Campaigns, Donations &amp; Verification
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg">
              Everything you need to know about launching a fundraiser, donating via ZAAD, eDahab, or card, and how we verify causes.
            </p>

            <div className="mt-7 max-w-xl">
              <div className="relative">
                <MagnifyingGlassIcon className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  placeholder="Search questions (e.g. fees, ZAAD, verification)..."
                  aria-label="Search FAQ"
                  className="h-12 w-full rounded-xl border border-slate-200 bg-white pr-11 pl-12 text-base text-slate-950 shadow-sm transition-colors placeholder:text-slate-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 dark:border-slate-800 dark:bg-slate-900 dark:text-white"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    aria-label="Clear search"
                    className="absolute top-1/2 right-1.5 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                  >
                    <XMarkIcon className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>

            {categories && totalQuestions > 0 && (
              <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-slate-500 tabular-nums dark:text-slate-400 sm:text-sm">
                <span className="inline-flex items-center gap-1.5">
                  <QuestionMarkCircleIcon className="h-4 w-4 text-primary" />
                  <span>{totalQuestions} answers</span>
                </span>
                <span aria-hidden>·</span>
                <span>{categories.length} categories</span>
                <span aria-hidden>·</span>
                <span>0% platform fee</span>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-12 sm:py-16 lg:py-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 safe-x">
          {isLoading && <MarketingPageLoading title="Loading FAQ" />}
          {isError && (
            <MarketingPageError
              title="Could not load FAQ"
              message="Check your connection and refresh the page."
            />
          )}

          {categories && (
            <>
              {/* Category Filter Tabs */}
              <div
                role="tablist"
                aria-label="Filter FAQ by category"
                className="no-scrollbar mb-8 flex items-center gap-2 overflow-x-auto pb-1 sm:mb-10"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={selectedCategory === 'all'}
                  onClick={() => setSelectedCategory('all')}
                  className={cn(
                    'min-h-11 shrink-0 whitespace-nowrap rounded-lg border px-4 py-2 text-sm font-medium transition-colors',
                    selectedCategory === 'all'
                      ? 'border-slate-950 bg-slate-950 text-white dark:border-white dark:bg-white dark:text-slate-950'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-950 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-slate-700 dark:hover:text-white',
                  )}
                >
                  All Topics ({totalQuestions})
                </button>
                {categories.map(cat => {
                  const active = selectedCategory === cat.id
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setSelectedCategory(cat.id)}
                      className={cn(
                        'min-h-11 shrink-0 whitespace-nowrap rounded-lg border px-4 py-2 text-sm font-medium tabular-nums transition-colors',
                        active
                          ? 'border-slate-950 bg-slate-950 text-white dark:border-white dark:bg-white dark:text-slate-950'
                          : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-950 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-slate-700 dark:hover:text-white',
                      )}
                    >
                      {cat.title} ({cat.items.length})
                    </button>
                  )
                })}
              </div>

              {filteredCategories.length > 0 ? (
                <div className="space-y-12">
                  {filteredCategories.map(category => (
                    <section key={category.id} id={category.id} className="scroll-mt-28">
                      <div className="mb-4 flex items-baseline justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
                        <h2 className="font-display text-xl font-bold text-slate-950 dark:text-white">
                          {category.title}
                        </h2>
                        <span className="text-xs font-semibold text-slate-500 tabular-nums dark:text-slate-400">
                          {category.items.length} questions
                        </span>
                      </div>
                      <Accordion items={category.items} />
                    </section>
                  ))}
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 px-6 py-12 text-center dark:border-slate-700 dark:bg-slate-900/40">
                  <p className="font-display text-base font-bold text-slate-900 dark:text-white">
                    No matching questions found
                  </p>
                  <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
                    Try different keywords or visit the Help Center for step-by-step guides.
                  </p>
                  <div className="mt-5 flex justify-center gap-3">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setQuery('')
                        setSelectedCategory('all')
                      }}
                    >
                      Reset filters
                    </Button>
                    <Link to="/help">
                      <Button size="sm">Help Center</Button>
                    </Link>
                  </div>
                </div>
              )}
            </>
          )}

          {/* Closing CTA */}
          <div className="mt-16 flex flex-col justify-between gap-6 rounded-2xl border border-slate-800 bg-slate-950 px-6 py-10 text-white sm:px-10 sm:py-12 lg:flex-row lg:items-center">
            <div className="max-w-xl">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
                Need More Detail?
              </p>
              <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                Explore Step-by-Step Guides in Our Help Center
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-300 sm:text-base">
                Walk through campaign setup, document verification, and ZAAD or eDahab payments.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center shrink-0">
              <Link to="/help" className="w-full sm:w-auto">
                <Button size="lg" className="w-full whitespace-nowrap sm:w-auto">
                  <span>Help Center</span>
                  <ArrowRightIcon className="h-4 w-4" />
                </Button>
              </Link>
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
