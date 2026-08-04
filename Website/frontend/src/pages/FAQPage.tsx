import SEOHead from '@/components/layout/SEOHead'
import Card from '@/components/ui/Card'

const faqs = [
  { q: 'How do I create a campaign?', a: 'Register an account, go to Dashboard, and click "Create Campaign". Fill in the details and submit for review.' },
  { q: 'How are campaigns verified?', a: 'Our team reviews each campaign, checking documents like National ID and hospital letters for medical campaigns.' },
  { q: 'What payment methods are accepted?', a: 'We support credit/debit cards, mobile money (ZAAD, eDahab), and bank transfers.' },
  { q: 'Can I donate anonymously?', a: 'Yes, you can choose to donate anonymously when making a donation.' },
  { q: 'How long does campaign approval take?', a: 'Most campaigns are reviewed within 24-48 hours.' },
]

export default function FAQPage() {
  return (
    <>
      <SEOHead title="FAQ" />
      <div className="max-w-4xl mx-auto px-4 py-12">
        <h1 className="text-3xl font-bold mb-8">FAQ</h1>
        <Card>
          <div className="space-y-6">
            {faqs.map(f => (
              <div key={f.q}>
                <h3 className="font-semibold text-lg">{f.q}</h3>
                <p className="text-gray-600 dark:text-gray-400 mt-1">{f.a}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </>
  )
}
