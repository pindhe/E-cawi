import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import MarketingPageLayout, { PageCTA } from '@/components/layout/MarketingPageLayout'
import { MarketingPageError, MarketingPageLoading } from '@/components/layout/MarketingPageStates'
import Accordion from '@/components/ui/Accordion'
import Card from '@/components/ui/Card'
import { getFAQ } from '@/services/contentService'

export default function FAQPage() {
  const { data: categories, isLoading, isError } = useQuery({
    queryKey: ['faq'],
    queryFn: getFAQ,
    staleTime: 10 * 60 * 1000,
  })

  const totalQuestions = categories?.reduce((sum, cat) => sum + cat.items.length, 0) ?? 0

  return (
    <MarketingPageLayout
      title="Frequently Asked Questions"
      subtitle="Find quick answers about campaigns, donations, verification, and your ilacaawi account."
      seoTitle="FAQ"
      seoDescription="Answers to common questions about ilacaawi crowdfunding — campaigns, donations, verification, and payments."
      breadcrumbs={[{ label: 'FAQ' }]}
      heroExtra={
        categories && totalQuestions > 0 ? (
          <div className="flex flex-wrap gap-3">
            <span className="rounded-full bg-primary/10 px-4 py-1.5 text-sm font-semibold text-primary">
              {totalQuestions} answers
            </span>
            <span className="rounded-full bg-white/80 px-4 py-1.5 text-sm text-gray-600 dark:bg-gray-900/80 dark:text-gray-400">
              {categories.length} categories
            </span>
          </div>
        ) : undefined
      }
    >
      {isLoading && <MarketingPageLoading title="Loading FAQ" />}
      {isError && (
        <MarketingPageError
          title="Could not load FAQ"
          message="Check your connection and refresh the page."
        />
      )}

      {categories && (
        <>
          <div className="mb-10 flex flex-wrap gap-2">
            {categories.map(cat => (
              <a
                key={cat.id}
                href={`#${cat.id}`}
                className="rounded-full border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition hover:border-primary hover:text-primary dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300"
              >
                {cat.title}
                <span className="ml-1.5 text-gray-400">({cat.items.length})</span>
              </a>
            ))}
          </div>

          <div className="space-y-12">
            {categories.map(category => (
              <section key={category.id} id={category.id} className="scroll-mt-28">
                <div className="mb-4 flex items-center gap-3">
                  <h2 className="text-lg font-bold text-gray-900 dark:text-white">{category.title}</h2>
                  <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-500 dark:bg-gray-800">
                    {category.items.length}
                  </span>
                </div>
                <Accordion items={category.items} />
              </section>
            ))}
          </div>
        </>
      )}

      <Card padding="lg" className="mt-10 border-primary/20 bg-primary/5 text-center">
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Still have questions?{' '}
          <Link to="/contact" className="font-semibold text-primary hover:underline">Contact our support team</Link>
          {' '}or visit the <Link to="/help" className="font-semibold text-primary hover:underline">Help Center</Link>.
        </p>
      </Card>

      <PageCTA
        title="Can't Find Your Answer?"
        description="Our support team is here to help with campaigns, donations, and account issues."
        primaryLabel="Contact Support"
        primaryTo="/contact"
        secondaryLabel="Help Center"
        secondaryTo="/help"
      />
    </MarketingPageLayout>
  )
}
