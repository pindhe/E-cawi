import { Link, useParams } from 'react-router-dom'
import { CalendarIcon, ClockIcon, ArrowLeftIcon } from '@heroicons/react/24/outline'
import MarketingPageLayout from '@/components/layout/MarketingPageLayout'
import Card from '@/components/ui/Card'

const posts: Record<string, {
  title: string
  excerpt: string
  date: string
  readTime: string
  category: string
  image: string
  content: string[]
}> = {
  'crowdfunding-changing-somaliland': {
    title: 'How Crowdfunding is Changing Somaliland',
    excerpt: 'From medical emergencies to school rebuilds, community fundraising is transforming lives.',
    date: '2026-03-01',
    readTime: '5 min read',
    category: 'Impact',
    image: 'https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?w=1200&q=80&auto=format&fit=crop',
    content: [
      'Crowdfunding has emerged as a powerful tool for communities across Somaliland. When traditional funding falls short, platforms like Caawi enable neighbors, diaspora communities, and strangers to come together for a common cause.',
      'Medical campaigns have seen some of the strongest support. Families facing surgery costs abroad have raised tens of thousands of dollars within weeks, thanks to social media sharing and verified campaign pages.',
      'Education is another growing category. Schools damaged by floods or lacking basic supplies have found donors willing to rebuild classrooms and provide desks, books, and uniforms for students.',
      'What makes Somaliland\'s crowdfunding unique is the deep sense of community obligation — deeqqa and wadajir — that drives people to give even when they themselves have limited means.',
      'As Caawi grows, we remain committed to verification, transparency, and local payment methods so every donation reaches those who need it most.',
    ],
  },
  'successful-campaign-tips': {
    title: '7 Tips for a Successful Campaign',
    excerpt: 'Proven strategies for reaching your fundraising goal.',
    date: '2026-02-15',
    readTime: '4 min read',
    category: 'Tips',
    image: 'https://images.unsplash.com/photo-1532629345422-7515f3d4bb93?w=1200&q=80&auto=format&fit=crop',
    content: [
      'Tell a personal, honest story. Donors connect with real people — share photos, details, and why this cause matters to you.',
      'Set a realistic goal. Research actual costs and break them down so donors understand where their money goes.',
      'Upload verification documents early. Verified campaigns receive more trust and higher conversion rates.',
      'Share on WhatsApp, Facebook, and Telegram. Most Somaliland donations come through personal networks.',
      'Post regular updates. Even small progress reports keep donors engaged and encourage additional giving.',
      'Thank every donor publicly (unless anonymous). Gratitude builds community and encourages others to give.',
      'Use a compelling cover image. Campaigns with strong visuals receive significantly more views.',
    ],
  },
  'meet-top-donors': {
    title: 'Meet Our Top Donors of 2026',
    excerpt: 'Celebrating generosity across our community.',
    date: '2026-02-01',
    readTime: '3 min read',
    category: 'Community',
    image: 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?w=1200&q=80&auto=format&fit=crop',
    content: [
      'Every month, Caawi donors prove that compassion knows no bounds. From students giving small amounts from their allowance to business owners sponsoring entire campaigns, our community continues to inspire.',
      'This year\'s top donors have supported causes across medical, education, orphan care, and emergency relief — often without seeking recognition.',
      'We celebrate anonymous donors too. Many choose to give quietly, driven purely by the desire to help.',
      'Thank you to everyone who has donated, shared a campaign, or simply spread the word about Caawi.',
    ],
  },
  'zaad-edahab-integration': {
    title: 'Donating with ZAAD & eDahab: A Complete Guide',
    excerpt: 'Step-by-step mobile money donations on Caawi.',
    date: '2026-01-20',
    readTime: '6 min read',
    category: 'News',
    image: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=1200&q=80&auto=format&fit=crop',
    content: [
      'ZAAD and eDahab are the most widely used mobile money services in Somaliland. Caawi integrates both so you can donate in seconds from your phone.',
      'To donate with ZAAD: select a campaign, enter your amount, choose ZAAD at checkout, and confirm the payment prompt on your phone.',
      'For eDahab: the process is identical — select eDahab, approve the transaction on your device, and receive an instant receipt.',
      'All transactions are encrypted and receipt numbers are generated automatically for your records.',
      'If you encounter payment issues, contact support@caawi.so with your transaction reference.',
    ],
  },
}

export default function BlogPostPage() {
  const { slug } = useParams<{ slug: string }>()
  const post = slug ? posts[slug] : undefined

  if (!post) {
    return (
      <MarketingPageLayout title="Article Not Found" subtitle="This blog post could not be found.">
        <Card padding="lg" className="text-center">
          <p className="text-gray-600 dark:text-gray-400">The article you are looking for does not exist.</p>
          <Link to="/blog" className="mt-4 inline-block font-semibold text-primary hover:underline">
            ← Back to Blog
          </Link>
        </Card>
      </MarketingPageLayout>
    )
  }

  return (
    <MarketingPageLayout
      title={post.title}
      subtitle={post.excerpt}
      seoTitle={post.title}
      seoDescription={post.excerpt}
      breadcrumbs={[{ label: 'Blog', to: '/blog' }, { label: post.title }]}
    >
      <Link to="/blog" className="mb-8 inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline">
        <ArrowLeftIcon className="h-4 w-4" /> Back to Blog
      </Link>

      <div className="overflow-hidden rounded-2xl">
        <img src={post.image} alt="" className="aspect-[21/9] w-full object-cover" />
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-4 text-sm text-gray-500">
        <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">{post.category}</span>
        <span className="inline-flex items-center gap-1.5"><CalendarIcon className="h-4 w-4" />{post.date}</span>
        <span className="inline-flex items-center gap-1.5"><ClockIcon className="h-4 w-4" />{post.readTime}</span>
      </div>

      <Card padding="lg" className="mt-8">
        <article className="prose prose-gray max-w-none dark:prose-invert prose-p:text-gray-600 dark:prose-p:text-gray-400">
          {post.content.map(paragraph => (
            <p key={paragraph.slice(0, 40)}>{paragraph}</p>
          ))}
        </article>
      </Card>
    </MarketingPageLayout>
  )
}
