import { Link } from 'react-router-dom'
import MarketingPageLayout, { SectionBlock } from '@/components/layout/MarketingPageLayout'
import Card from '@/components/ui/Card'

const sections = [
  { id: 'introduction', title: 'Introduction' },
  { id: 'collect', title: 'Information We Collect' },
  { id: 'use', title: 'How We Use Information' },
  { id: 'sharing', title: 'Information Sharing' },
  { id: 'security', title: 'Data Security' },
  { id: 'cookies', title: 'Cookies & Tracking' },
  { id: 'rights', title: 'Your Rights' },
  { id: 'contact', title: 'Contact Us' },
]

const lastUpdated = 'March 1, 2026'

export default function PrivacyPage() {
  return (
    <MarketingPageLayout
      title="Privacy Policy"
      subtitle="Your privacy matters to us. This policy explains how Caawi collects, uses, and protects your personal information."
      seoDescription="Caawi Privacy Policy — how we collect, use, and protect your personal data on our crowdfunding platform."
      breadcrumbs={[{ label: 'Privacy Policy' }]}
      wide
    >
      <div className="grid gap-10 lg:grid-cols-4">
        <aside className="lg:col-span-1">
          <Card padding="md" className="sticky top-24">
            <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-gray-500">On this page</p>
            <nav className="space-y-1">
              {sections.map(section => (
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
          <SectionBlock title="Introduction" id="introduction">
            <p>
              At Caawi (&ldquo;we,&rdquo; &ldquo;us,&rdquo; or &ldquo;our&rdquo;), we are committed to protecting your privacy.
              This Privacy Policy describes how we handle personal information when you use our website,
              mobile services, and crowdfunding platform at caawi.so.
            </p>
            <p>
              By using Caawi, you agree to the collection and use of information in accordance with this policy.
            </p>
          </SectionBlock>

          <SectionBlock title="Information We Collect" id="collect">
            <p>We collect information you provide directly to us, including:</p>
            <ul>
              <li><strong>Account data:</strong> name, email, phone number, password, city, and profile photo</li>
              <li><strong>Campaign data:</strong> story, goal amount, documents, National ID, hospital letters</li>
              <li><strong>Donation data:</strong> amount, payment method, optional message, and receipt details</li>
              <li><strong>Communications:</strong> messages you send to our support team</li>
            </ul>
            <p>We also automatically collect usage data such as IP address, browser type, pages visited, and device information.</p>
          </SectionBlock>

          <SectionBlock title="How We Use Your Information" id="use">
            <p>We use your information to:</p>
            <ul>
              <li>Process donations and send receipts</li>
              <li>Review and verify campaigns</li>
              <li>Send notifications about your account, campaigns, and donations</li>
              <li>Improve platform security and prevent fraud</li>
              <li>Respond to support requests</li>
              <li>Comply with legal obligations</li>
            </ul>
          </SectionBlock>

          <SectionBlock title="Information Sharing" id="sharing">
            <p>
              We do not sell your personal information. We may share data with:
            </p>
            <ul>
              <li><strong>Payment processors</strong> to complete transactions (ZAAD, eDahab, banks)</li>
              <li><strong>Service providers</strong> who help us operate the platform (hosting, email)</li>
              <li><strong>Legal authorities</strong> when required by law or to protect our users</li>
            </ul>
            <p>Campaign information you choose to make public (story, progress, updates) is visible to all platform visitors.</p>
          </SectionBlock>

          <SectionBlock title="Data Security" id="security">
            <p>We implement industry-standard security measures including:</p>
            <ul>
              <li>JWT-based authentication with secure token storage</li>
              <li>HTTPS encryption for all data in transit</li>
              <li>Password hashing and account lockout protections</li>
              <li>Admin review workflows for campaign verification</li>
              <li>Regular security audits and monitoring</li>
            </ul>
            <p>No method of transmission over the Internet is 100% secure. We strive to protect your data but cannot guarantee absolute security.</p>
          </SectionBlock>

          <SectionBlock title="Cookies & Tracking" id="cookies">
            <p>
              We use essential cookies to keep you logged in and remember your theme preferences.
              We do not use third-party advertising cookies. You can disable cookies in your browser settings,
              though some features may not function correctly.
            </p>
          </SectionBlock>

          <SectionBlock title="Your Rights" id="rights">
            <p>You have the right to:</p>
            <ul>
              <li>Access and update your personal information in account settings</li>
              <li>Request deletion of your account and associated data</li>
              <li>Opt out of marketing communications</li>
              <li>Request a copy of your data</li>
            </ul>
            <p>To exercise these rights, contact us at <a href="mailto:privacy@caawi.so" className="text-primary hover:underline">privacy@caawi.so</a>.</p>
          </SectionBlock>

          <SectionBlock title="Contact Us" id="contact">
            <p>
              For privacy-related questions, contact our Data Protection team at{' '}
              <a href="mailto:privacy@caawi.so" className="text-primary hover:underline">privacy@caawi.so</a>{' '}
              or visit our <Link to="/contact" className="text-primary hover:underline">Contact page</Link>.
            </p>
          </SectionBlock>
        </div>
      </div>
    </MarketingPageLayout>
  )
}
