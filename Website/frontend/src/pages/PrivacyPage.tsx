import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import MarketingPageLayout, { SectionBlock } from '@/components/layout/MarketingPageLayout'
import { MarketingPageError, MarketingPageLoading } from '@/components/layout/MarketingPageStates'
import Card from '@/components/ui/Card'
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
    <MarketingPageLayout
      title="Privacy Policy"
      subtitle="Your privacy matters to us. This policy explains how ilacaawi collects, uses, and protects your personal information."
      seoDescription="ilacaawi Privacy Policy — how we collect, use, and protect your personal data on our crowdfunding platform."
      breadcrumbs={[{ label: 'Privacy Policy' }]}
      wide
    >
      {isLoading && <MarketingPageLoading title="Loading privacy policy" />}
      {isError && <MarketingPageError title="Could not load privacy policy" />}

      {data && (
        <div className="grid gap-10 lg:grid-cols-4">
          <aside className="lg:col-span-1">
            <Card padding="md" className="sticky top-24">
              <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-gray-500">On this page</p>
              <nav className="space-y-1">
                {data.sections.map(section => (
                  <a
                    key={section.id}
                    href={`#${section.id}`}
                    className="block rounded-lg px-3 py-2 text-sm text-gray-600 transition hover:bg-gray-50 hover:text-primary dark:text-gray-400 dark:hover:bg-gray-800"
                  >
                    {section.title}
                  </a>
                ))}
              </nav>
              <p className="mt-6 border-t border-gray-200 pt-4 text-xs text-gray-500 dark:border-gray-700">
                Last updated: {lastUpdated}
              </p>
            </Card>
          </aside>

          <div className="lg:col-span-3 space-y-10">
            {data.sections.map(section => (
              <SectionBlock key={section.id} title={section.title} id={section.id}>
                <div dangerouslySetInnerHTML={{ __html: section.content }} />
              </SectionBlock>
            ))}

            <p className="text-sm text-gray-500">
              Questions? <Link to="/contact" className="font-semibold text-primary hover:underline">Contact us</Link>.
            </p>
          </div>
        </div>
      )}
    </MarketingPageLayout>
  )
}
