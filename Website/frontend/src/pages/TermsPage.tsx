import { Link } from 'react-router-dom'
import MarketingPageLayout, { SectionBlock } from '@/components/layout/MarketingPageLayout'
import Card from '@/components/ui/Card'

const sections = [
  { id: 'agreement', title: 'Agreement to Terms' },
  { id: 'eligibility', title: 'Eligibility' },
  { id: 'campaigns', title: 'Campaign Guidelines' },
  { id: 'donations', title: 'Donations & Payments' },
  { id: 'fees', title: 'Fees' },
  { id: 'prohibited', title: 'Prohibited Conduct' },
  { id: 'termination', title: 'Account Termination' },
  { id: 'liability', title: 'Limitation of Liability' },
  { id: 'contact', title: 'Contact' },
]

const lastUpdated = 'March 1, 2026'

export default function TermsPage() {
  return (
    <MarketingPageLayout
      title="Terms of Service"
      subtitle="Please read these terms carefully before using Caawi. By accessing our platform, you agree to be bound by these conditions."
      seoDescription="Caawi Terms of Service — campaign guidelines, donation policies, and platform rules."
      breadcrumbs={[{ label: 'Terms of Service' }]}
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
          <SectionBlock title="Agreement to Terms" id="agreement">
            <p>
              Welcome to Caawi. These Terms of Service (&ldquo;Terms&rdquo;) govern your access to and use of the
              Caawi crowdfunding platform, website, and related services. By creating an account or using
              our services, you agree to these Terms.
            </p>
          </SectionBlock>

          <SectionBlock title="Eligibility" id="eligibility">
            <p>To use Caawi, you must:</p>
            <ul>
              <li>Be at least 18 years old, or have parental/guardian consent</li>
              <li>Provide accurate and complete registration information</li>
              <li>Not be prohibited from using the platform under applicable law</li>
              <li>Comply with all local regulations regarding fundraising in Somaliland</li>
            </ul>
          </SectionBlock>

          <SectionBlock title="Campaign Guidelines" id="campaigns">
            <p>All campaign owners must:</p>
            <ul>
              <li>Provide truthful, accurate descriptions of their cause and financial need</li>
              <li>Upload required verification documents when requested</li>
              <li>Use funds solely for the stated purpose of the campaign</li>
              <li>Post regular updates to keep donors informed</li>
              <li>Not create duplicate, misleading, or fraudulent campaigns</li>
            </ul>
            <p>
              Caawi reserves the right to approve, reject, pause, or remove any campaign that violates
              these guidelines or appears fraudulent. Campaign owners may be required to provide proof of
              fund usage upon request.
            </p>
          </SectionBlock>

          <SectionBlock title="Donations & Payments" id="donations">
            <p>
              Donations made through Caawi are generally final and non-refundable, except where a campaign
              is determined to be fraudulent following investigation. Donors are responsible for verifying
              campaign details before donating.
            </p>
            <p>
              We support ZAAD, eDahab, Premier Wallet, and bank transfer. Payment processing is handled by
              third-party providers subject to their own terms.
            </p>
          </SectionBlock>

          <SectionBlock title="Fees" id="fees">
            <p>
              Caawi charges <strong>zero platform fees</strong>. 100% of donations go to the campaign.
              Payment providers may charge transaction fees independent of Caawi.
            </p>
          </SectionBlock>

          <SectionBlock title="Prohibited Conduct" id="prohibited">
            <p>Users may not:</p>
            <ul>
              <li>Create fake or misleading campaigns</li>
              <li>Impersonate another person or organization</li>
              <li>Use the platform for money laundering or illegal activities</li>
              <li>Harass other users or post abusive content</li>
              <li>Attempt to circumvent platform security measures</li>
              <li>Scrape or automated-access the platform without permission</li>
            </ul>
          </SectionBlock>

          <SectionBlock title="Account Termination" id="termination">
            <p>
              We may suspend or terminate accounts that violate these Terms, engage in fraudulent activity,
              or harm other users. You may delete your account at any time through dashboard settings.
            </p>
          </SectionBlock>

          <SectionBlock title="Limitation of Liability" id="liability">
            <p>
              Caawi provides a platform connecting donors and campaign owners. We do not guarantee campaign
              outcomes or the accuracy of campaign claims. To the fullest extent permitted by law, Caawi
              is not liable for indirect, incidental, or consequential damages arising from platform use.
            </p>
          </SectionBlock>

          <SectionBlock title="Contact" id="contact">
            <p>
              Questions about these Terms? Contact us at{' '}
              <a href="mailto:legal@caawi.so" className="text-primary hover:underline">legal@caawi.so</a>{' '}
              or through our <Link to="/contact" className="text-primary hover:underline">Contact page</Link>.
            </p>
          </SectionBlock>
        </div>
      </div>
    </MarketingPageLayout>
  )
}
