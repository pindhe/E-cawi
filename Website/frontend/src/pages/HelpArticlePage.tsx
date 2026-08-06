import { Link, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
  ArrowLeftIcon,
  ChatBubbleLeftRightIcon,
  DocumentTextIcon,
} from '@heroicons/react/24/outline'
import MarketingPageLayout from '@/components/layout/MarketingPageLayout'
import { MarketingPageLoading } from '@/components/layout/MarketingPageStates'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import { getHelpArticle } from '@/services/contentService'

export default function HelpArticlePage() {
  const { slug } = useParams<{ slug: string }>()

  const { data: article, isLoading, isError } = useQuery({
    queryKey: ['help-article', slug],
    queryFn: () => getHelpArticle(slug!),
    enabled: !!slug,
    staleTime: 10 * 60 * 1000,
  })

  if (isLoading) {
    return (
      <MarketingPageLayout title="Help Center" breadcrumbs={[{ label: 'Help', to: '/help' }, { label: 'Loading...' }]}>
        <MarketingPageLoading title="Loading guide" />
      </MarketingPageLayout>
    )
  }

  if (isError || !article) {
    return (
      <MarketingPageLayout title="Guide Not Found" breadcrumbs={[{ label: 'Help', to: '/help' }]}>
        <Card padding="lg" className="mx-auto max-w-lg text-center">
          <DocumentTextIcon className="mx-auto h-12 w-12 text-gray-300" />
          <h2 className="mt-4 text-xl font-bold">Guide not found</h2>
          <p className="mt-2 text-gray-600 dark:text-gray-400">
            This help article may have been moved or removed.
          </p>
          <Link to="/help" className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline">
            <ArrowLeftIcon className="h-4 w-4" />
            Back to Help Center
          </Link>
        </Card>
      </MarketingPageLayout>
    )
  }

  const paragraphs = article.body
    ? article.body.split(/\n\n+/).filter(Boolean)
    : [article.summary]

  return (
    <MarketingPageLayout
      title={article.title}
      subtitle={article.summary}
      seoDescription={article.summary}
      breadcrumbs={[{ label: 'Help Center', to: '/help' }, { label: article.title }]}
      wide
    >
      <article className="mx-auto max-w-3xl">
        <div className="mb-8 flex flex-wrap items-center gap-3">
          <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-primary">
            {article.tag}
          </span>
        </div>

        <Card padding="lg" className="border-primary/10">
          <div className="prose prose-lg max-w-none dark:prose-invert prose-p:leading-relaxed prose-p:text-gray-600 dark:prose-p:text-gray-400 prose-headings:font-bold">
            {paragraphs.map((paragraph, i) => (
              <p key={i}>{paragraph}</p>
            ))}
          </div>
        </Card>

        <Card padding="lg" className="mt-8 border-primary/20 bg-gradient-to-br from-primary/5 to-transparent">
          <h3 className="font-bold text-gray-900 dark:text-white">Still need help?</h3>
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
            Our support team is happy to walk you through campaigns, donations, or account issues.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link to="/contact">
              <Button>
                <ChatBubbleLeftRightIcon className="mr-2 h-4 w-4" />
                Contact Support
              </Button>
            </Link>
            <Link to="/faq">
              <Button variant="outline">View FAQ</Button>
            </Link>
          </div>
        </Card>

        <div className="mt-8">
          <Link
            to="/help"
            className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
          >
            <ArrowLeftIcon className="h-4 w-4" />
            Back to all help topics
          </Link>
        </div>
      </article>
    </MarketingPageLayout>
  )
}
