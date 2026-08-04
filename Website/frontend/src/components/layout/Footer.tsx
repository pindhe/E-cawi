import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useState } from 'react'
import toast from 'react-hot-toast'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'

export default function Footer() {
  const { t, i18n } = useTranslation()
  const [email, setEmail] = useState('')

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault()
    if (!email.trim()) return
    toast.success('Subscribed to newsletter!')
    setEmail('')
  }

  const toggleLang = () => {
    const newLang = i18n.language === 'en' ? 'so' : 'en'
    i18n.changeLanguage(newLang)
    document.documentElement.dir = newLang === 'so' ? 'rtl' : 'ltr'
  }

  return (
    <footer className="bg-gray-50 dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center">
                <span className="text-white font-bold text-lg">C</span>
              </div>
              <span className="text-xl font-bold gradient-text">Caawi</span>
            </div>
            <p className="text-gray-600 dark:text-gray-400 text-sm">
              Somaliland&apos;s trusted crowdfunding platform for medical, education, emergency, and community causes.
            </p>
            <div className="flex gap-3 mt-4">
              {['facebook', 'twitter', 'instagram', 'telegram'].map(social => (
                <a key={social} href={`https://${social}.com/caawi`} target="_blank" rel="noopener noreferrer"
                  className="w-9 h-9 rounded-xl bg-gray-200 dark:bg-gray-800 flex items-center justify-center hover:bg-primary hover:text-white transition-colors text-sm font-bold capitalize">
                  {social[0].toUpperCase()}
                </a>
              ))}
            </div>
          </div>

          <div>
            <h4 className="font-semibold mb-4">{t('footer.quickLinks')}</h4>
            <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
              <li><Link to="/about" className="hover:text-primary">{t('nav.about')}</Link></li>
              <li><Link to="/faq" className="hover:text-primary">{t('footer.faq')}</Link></li>
              <li><Link to="/help" className="hover:text-primary">{t('footer.help')}</Link></li>
              <li><Link to="/blog" className="hover:text-primary">{t('footer.blog')}</Link></li>
              <li><Link to="/privacy" className="hover:text-primary">{t('footer.privacy')}</Link></li>
              <li><Link to="/terms" className="hover:text-primary">{t('footer.terms')}</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4">{t('nav.campaigns')}</h4>
            <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
              <li><Link to="/search?category=medical" className="hover:text-primary">Medical</Link></li>
              <li><Link to="/search?category=education" className="hover:text-primary">Education</Link></li>
              <li><Link to="/search?category=emergency" className="hover:text-primary">Emergency</Link></li>
              <li><Link to="/search?is_verified=true" className="hover:text-primary">Verified</Link></li>
              <li><Link to="/campaigns/create" className="hover:text-primary">{t('nav.createCampaign')}</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4">{t('footer.newsletter')}</h4>
            <form onSubmit={handleSubscribe} className="space-y-3">
              <Input
                type="email"
                placeholder={t('footer.emailPlaceholder')}
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
              />
              <Button type="submit" fullWidth>{t('footer.subscribe')}</Button>
            </form>
            <button onClick={toggleLang} className="mt-4 text-sm text-primary hover:underline">
              {i18n.language === 'en' ? '🇸🇴 Somali' : '🇬🇧 English'}
            </button>
          </div>
        </div>

        <div className="mt-8 pt-8 border-t border-gray-200 dark:border-gray-800 text-center text-sm text-gray-500">
          {t('footer.copyright')}
        </div>
      </div>
    </footer>
  )
}
