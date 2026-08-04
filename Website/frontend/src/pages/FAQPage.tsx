import { Link } from 'react-router-dom'
import MarketingPageLayout, { PageCTA } from '@/components/layout/MarketingPageLayout'
import Accordion from '@/components/ui/Accordion'

const faqCategories = [
  {
    id: 'general',
    title: 'General',
    items: [
      {
        id: 'what-is-caawi',
        question: 'What is Caawi?',
        answer: 'Caawi is Somaliland\'s trusted crowdfunding platform. We connect people who need financial help with donors who want to support medical, education, emergency, family, mosque, business, orphan, and community causes.',
      },
      {
        id: 'is-caawi-free',
        question: 'Does Caawi charge platform fees?',
        answer: 'No. Caawi charges zero platform fees. 100% of your donation goes directly to the campaign you support. Payment providers may apply their own transaction fees.',
      },
      {
        id: 'platform',
        question: 'Is Caawi available on mobile?',
        answer: 'Yes. Caawi works on any modern phone browser. You can search campaigns, donate with ZAAD or eDahab, and manage your account from your mobile device.',
      },
    ],
  },
  {
    id: 'campaigns',
    title: 'Campaigns',
    items: [
      {
        id: 'create-campaign',
        question: 'How do I create a campaign?',
        answer: 'Register an account, click "Start a Campaign" in the navigation, fill in your story, goal, deadline, and upload supporting documents. Submit for review — our team typically approves campaigns within 24–48 hours.',
      },
      {
        id: 'verification',
        question: 'How are campaigns verified?',
        answer: 'Our admin team reviews each submission. Medical campaigns may require hospital letters and National ID. Verified campaigns display a badge so donors know the case has been checked.',
      },
      {
        id: 'approval-time',
        question: 'How long does campaign approval take?',
        answer: 'Most campaigns are reviewed within 24–48 hours. Emergency campaigns are prioritized. You\'ll receive a notification once your campaign is approved or if changes are needed.',
      },
    ],
  },
  {
    id: 'donations',
    title: 'Donations',
    items: [
      {
        id: 'payment-methods',
        question: 'What payment methods are accepted?',
        answer: 'We support ZAAD, eDahab, Premier Wallet, and bank transfer — all popular payment methods in Somaliland. Choose your preferred method at checkout.',
      },
      {
        id: 'anonymous',
        question: 'Can I donate anonymously?',
        answer: 'Yes. When making a donation, check the "Donate Anonymously" option. Your name will not appear publicly on the campaign page.',
      },
      {
        id: 'refunds',
        answer: 'Donations are generally final. If a campaign is found to be fraudulent after investigation, we work with payment providers on refund procedures. Contact support@caawi.so for assistance.',
        question: 'Can I get a refund?',
      },
    ],
  },
  {
    id: 'account',
    title: 'Account & Security',
    items: [
      {
        id: 'account-security',
        question: 'How is my data protected?',
        answer: 'We use JWT authentication, encrypted connections (HTTPS), and secure password storage. We never share your personal data with third parties without consent.',
      },
      {
        id: 'reset-password',
        question: 'I forgot my password. What do I do?',
        answer: 'Click "Forgot Password" on the login page, enter your email, and follow the reset link sent to your inbox.',
      },
    ],
  },
]

export default function FAQPage() {
  return (
    <MarketingPageLayout
      title="Frequently Asked Questions"
      subtitle="Find quick answers about campaigns, donations, verification, and your Caawi account."
      seoTitle="FAQ"
      seoDescription="Answers to common questions about Caawi crowdfunding — campaigns, donations, verification, and payments."
      breadcrumbs={[{ label: 'FAQ' }]}
    >
      <div className="mb-10 flex flex-wrap gap-2">
        {faqCategories.map(cat => (
          <a
            key={cat.id}
            href={`#${cat.id}`}
            className="rounded-full border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition hover:border-primary hover:text-primary dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300"
          >
            {cat.title}
          </a>
        ))}
      </div>

      <div className="space-y-12">
        {faqCategories.map(category => (
          <section key={category.id} id={category.id} className="scroll-mt-28">
            <h2 className="mb-4 text-lg font-bold text-gray-900 dark:text-white">{category.title}</h2>
            <Accordion items={category.items} />
          </section>
        ))}
      </div>

      <p className="mt-10 text-center text-sm text-gray-500">
        Still have questions?{' '}
        <Link to="/contact" className="font-semibold text-primary hover:underline">Contact our support team</Link>
        {' '}or visit the <Link to="/help" className="font-semibold text-primary hover:underline">Help Center</Link>.
      </p>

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
