import SEOHead from '@/components/layout/SEOHead'
import Card from '@/components/ui/Card'

export default function TermsPage() {
  return (
    <>
      <SEOHead title="Terms of Service" />
      <div className="max-w-4xl mx-auto px-4 py-12">
        <h1 className="text-3xl font-bold mb-8">Terms of Service</h1>
        <Card>
          <p>By using Caawi, you agree to these terms of service.</p>
          <h2 className="text-xl font-bold mt-6 mb-3">Campaign Guidelines</h2>
          <p>All campaigns must provide accurate information. Fraudulent campaigns will be removed and users may be banned.</p>
          <h2 className="text-xl font-bold mt-6 mb-3">Donations</h2>
          <p>Donations are final unless a campaign is found to be fraudulent. Caawi charges no platform fees.</p>
        </Card>
      </div>
    </>
  )
}
