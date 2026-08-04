import SEOHead from '@/components/layout/SEOHead'
import Card from '@/components/ui/Card'

export default function PrivacyPage() {
  return (
    <>
      <SEOHead title="Privacy Policy" />
      <div className="max-w-4xl mx-auto px-4 py-12">
        <h1 className="text-3xl font-bold mb-8">Privacy Policy</h1>
        <Card>
          <p>At Caawi, we take your privacy seriously. This policy describes how we collect, use, and protect your personal information.</p>
          <h2 className="text-xl font-bold mt-6 mb-3">Information We Collect</h2>
          <p>We collect information you provide during registration, campaign creation, and donations including name, email, phone number, and payment details.</p>
          <h2 className="text-xl font-bold mt-6 mb-3">How We Use Your Information</h2>
          <p>Your information is used to process donations, verify campaigns, send notifications, and improve our services.</p>
          <h2 className="text-xl font-bold mt-6 mb-3">Data Security</h2>
          <p>We implement JWT authentication, CSRF protection, rate limiting, and encrypted connections to protect your data.</p>
        </Card>
      </div>
    </>
  )
}
