import type { ReactNode } from 'react'
import SEOHead from '@/components/layout/SEOHead'
import Card from '@/components/ui/Card'

function StaticPageLayout({ title, children }: { title: string; children: ReactNode }) {
  return (
    <>
      <SEOHead title={title} />
      <div className="max-w-4xl mx-auto px-4 py-12">
        <h1 className="text-3xl font-bold mb-8">{title}</h1>
        <Card className="prose dark:prose-invert max-w-none">{children}</Card>
      </div>
    </>
  )
}

export default function AboutPage() {
  return (
    <StaticPageLayout title="About Caawi">
      <p>Caawi is Somaliland&apos;s premier crowdfunding platform, connecting generous donors with people in need across medical, education, emergency, family, mosque, business, orphan, and community causes.</p>
      <h2 className="text-xl font-bold mt-6 mb-3">Our Mission</h2>
      <p>We believe that together, we can change lives. Caawi provides a transparent, secure, and verified platform for fundraising in Somaliland.</p>
      <h2 className="text-xl font-bold mt-6 mb-3">Why Caawi?</h2>
      <ul className="list-disc pl-6 space-y-2">
        <li>Verified campaigns with document verification</li>
        <li>Local payment methods: ZAAD, eDahab, Premier Wallet, Bank</li>
        <li>Full transparency with real-time progress tracking</li>
        <li>Support in English and Somali</li>
      </ul>
    </StaticPageLayout>
  )
}
