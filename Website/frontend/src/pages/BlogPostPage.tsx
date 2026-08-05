import { Link, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { CalendarIcon, ClockIcon, ArrowLeftIcon } from '@heroicons/react/24/outline'
import MarketingPageLayout from '@/components/layout/MarketingPageLayout'
import { MarketingPageLoading } from '@/components/layout/MarketingPageStates'
import Card from '@/components/ui/Card'
import { getBlogPost } from '@/services/contentService'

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

  if (isLoading) {
    return (
      <MarketingPageLayout title="Blog" breadcrumbs={[{ label: 'Blog', to: '/blog' }, { label: 'Loading...' }]}>
        <MarketingPageLoading title="Loading article" />
      </MarketingPageLayout>
    )
  }

  if (isError || !post) {
    return (
      <MarketingPageLayout title="Article Not Found" breadcrumbs={[{ label: 'Blog', to: '/blog' }]}>
        <Card padding="lg" className="text-center">
          <h2 className="text-xl font-bold">Article not found</h2>
          <p className="mt-2 text-gray-600 dark:text-gray-400">This blog post may have been removed or the link is incorrect.</p>
          <Link to="/blog" className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline">
            <ArrowLeftIcon className="h-4 w-4" />
            Back to Blog
          </Link>
        </Card>
      </MarketingPageLayout>
    )
  }

  return (
    <MarketingPageLayout
      title={post.title}
      subtitle={post.excerpt}
      seoDescription={post.excerpt}
      breadcrumbs={[{ label: 'Blog', to: '/blog' }, { label: post.title }]}
      wide
    >
      <article className="mx-auto max-w-3xl">
        {post.cover_image && (
          <div className="mb-8 overflow-hidden rounded-2xl">
            <img src={post.cover_image} alt="" className="aspect-[21/9] w-full object-cover" />
          </div>
        )}

        <div className="mb-8 flex flex-wrap items-center gap-4 text-sm text-gray-500">
          <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-primary">
            {post.category}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CalendarIcon className="h-4 w-4" />
            {formatDate(post.published_at)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <ClockIcon className="h-4 w-4" />
            {post.read_time}
          </span>
        </div>

        <div className="prose prose-lg prose-gray max-w-none dark:prose-invert prose-p:leading-relaxed prose-p:text-gray-600 dark:prose-p:text-gray-400">
          {post.content_paragraphs.map((paragraph, i) => (
            <p key={i}>{paragraph}</p>
          ))}
        </div>

        <div className="mt-12 border-t border-gray-200 pt-8 dark:border-gray-800">
          <Link
            to="/blog"
            className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
          >
            <ArrowLeftIcon className="h-4 w-4" />
            Back to all articles
          </Link>
        </div>
      </article>
    </MarketingPageLayout>
  )
}
