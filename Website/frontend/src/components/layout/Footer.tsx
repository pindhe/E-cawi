import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import {
  ArrowRightIcon,
  CheckCircleIcon,
  EnvelopeIcon,
  LifebuoyIcon,
  MapPinIcon,
  PhoneIcon,
} from '@heroicons/react/24/outline'
import Logo from '@/components/ui/Logo'
import { getSiteSettings } from '@/services/contentService'
import { useAuth } from '@/contexts/AuthContext'
import { useOpenCreateCampaignFromHere } from '@/hooks/useOpenCreateCampaignFromHere'

function SocialIcon({ label, children, href }: { label: string; children: React.ReactNode; href: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:border-primary hover:bg-primary hover:text-white dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400 dark:hover:border-primary dark:hover:bg-primary dark:hover:text-white sm:h-9 sm:w-9"
    >
      {children}
    </a>
  )
}

function FooterNavLink({ to, children }: { to: string; children: React.ReactNode }) {
  return (
    <li>
      <Link
        to={to}
        className="inline-block py-1 text-xs font-medium text-slate-600 transition-colors hover:text-slate-950 dark:text-slate-400 dark:hover:text-white sm:py-0.5 sm:text-sm"
      >
        {children}
      </Link>
    </li>
  )
}

function FooterHeading({ children }: { children: React.ReactNode }) {
  return (
    <h4 className="mb-2.5 font-display text-[11px] font-bold uppercase tracking-[0.14em] text-slate-950 dark:text-white">
      {children}
    </h4>
  )
}

const socialLinks = [
  {
    label: 'Facebook',
    href: 'https://www.facebook.com/pindhe2k/',
    icon: (
      <svg className="h-3.5 w-3.5" fill="currentColor" viewBox="0 0 24 24" aria-hidden>
        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
      </svg>
    ),
  },
  {
    label: 'LinkedIn',
    href: 'https://www.linkedin.com/in/nour-pindhe-44b711312/',
    icon: (
      <svg className="h-3.5 w-3.5" fill="currentColor" viewBox="0 0 24 24" aria-hidden>
        <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
      </svg>
    ),
  },
  {
    label: 'GitHub',
    href: 'https://github.com/pindhe/ilacaawi',
    icon: (
      <svg className="h-3.5 w-3.5" fill="currentColor" viewBox="0 0 24 24" aria-hidden>
        <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
      </svg>
    ),
  },
]

export default function Footer() {
  const { t } = useTranslation()
  const { isAuthenticated } = useAuth()
  const openCreateModal = useOpenCreateCampaignFromHere()
  const [email, setEmail] = useState('')
  const [subscribed, setSubscribed] = useState(false)

  const { data: settings } = useQuery({
    queryKey: ['site-settings'],
    queryFn: getSiteSettings,
    staleTime: 10 * 60 * 1000,
  })

  const supportEmail = settings?.support_email || 'support@e-cawi.so'
  const supportPhone = settings?.support_phone || '+252 63 456 7890'
  const officeAddress = settings?.office_address || 'Hargeisa, East Africa'

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = email.trim()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      toast.error('Please enter a valid email address')
      return
    }
    toast.success(t('footer.subscribeSuccess'))
    setEmail('')
    setSubscribed(true)
  }

  return (
    <footer className="mt-auto border-t border-slate-200 bg-[#fafaf9] dark:border-slate-800 dark:bg-[#090d16]">
      <div className="mx-auto max-w-7xl px-4 safe-x sm:px-6 lg:px-8">
        {/* Compact 4-column grid */}
        <div className="grid grid-cols-2 gap-x-6 gap-y-8 py-8 sm:py-10 lg:grid-cols-12 lg:gap-8">
          {/* Brand & Compact Contact */}
          <div className="col-span-2 lg:col-span-4">
            <Logo size="sm" showTagline={false} linkTo="/" className="mb-2.5" />
            <p className="mb-3.5 max-w-xs text-xs leading-relaxed text-slate-600 dark:text-slate-400 sm:text-sm">
              Trusted crowdfunding for verified medical, education, and emergency relief across East Africa.
            </p>

            <div className="mb-3.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-600 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <MapPinIcon className="h-3.5 w-3.5 text-primary" />
                <span>{officeAddress}</span>
              </span>
              <a
                href={`mailto:${supportEmail}`}
                className="inline-flex items-center gap-1.5 transition-colors hover:text-slate-950 dark:hover:text-white"
              >
                <EnvelopeIcon className="h-3.5 w-3.5 text-primary" />
                <span>{supportEmail}</span>
              </a>
              <a
                href={`tel:${supportPhone.replace(/\s+/g, '')}`}
                className="inline-flex items-center gap-1.5 transition-colors hover:text-slate-950 dark:hover:text-white"
              >
                <PhoneIcon className="h-3.5 w-3.5 text-primary" />
                <span>{supportPhone}</span>
              </a>
            </div>

            <div className="flex items-center gap-2">
              {socialLinks.map(social => (
                <SocialIcon key={social.label} label={social.label} href={social.href}>
                  {social.icon}
                </SocialIcon>
              ))}
            </div>
          </div>

          {/* Explore Causes */}
          <div className="col-span-1 lg:col-span-2">
            <FooterHeading>Causes</FooterHeading>
            <ul className="space-y-1.5">
              <FooterNavLink to="/search">All Campaigns</FooterNavLink>
              <FooterNavLink to="/search?category=medical">Medical Relief</FooterNavLink>
              <FooterNavLink to="/search?category=education">Education</FooterNavLink>
              <FooterNavLink to="/search?emergency=true">Emergency</FooterNavLink>
              <li>
                {isAuthenticated ? (
                  <button
                    type="button"
                    onClick={openCreateModal}
                    className="text-xs font-semibold text-primary transition-colors hover:text-primary-dark sm:text-sm"
                  >
                    {t('nav.createCampaign')}
                  </button>
                ) : (
                  <Link
                    to="/register"
                    className="text-xs font-semibold text-primary transition-colors hover:text-primary-dark sm:text-sm"
                  >
                    {t('nav.createCampaign')}
                  </Link>
                )}
              </li>
            </ul>
          </div>

          {/* Platform */}
          <div className="col-span-1 lg:col-span-2">
            <FooterHeading>Platform</FooterHeading>
            <ul className="space-y-1.5">
              <FooterNavLink to="/about">{t('nav.about')}</FooterNavLink>
              <FooterNavLink to="/help">{t('footer.help')}</FooterNavLink>
              <FooterNavLink to="/faq">{t('footer.faq')}</FooterNavLink>
              <FooterNavLink to="/blog">{t('footer.blog')}</FooterNavLink>
            </ul>
          </div>

          {/* Compact Help + Newsletter Card */}
          <div className="col-span-2 lg:col-span-4">
            <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/70">
              <div className="flex items-center justify-between gap-2">
                <h4 className="font-display text-[11px] font-bold uppercase tracking-[0.14em] text-slate-950 dark:text-white">
                  {t('footer.newsletter')}
                </h4>
                <Link
                  to="/help"
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700 transition-colors hover:border-primary hover:text-primary dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  <LifebuoyIcon className="h-3.5 w-3.5 text-primary" />
                  <span>{t('footer.help')}</span>
                </Link>
              </div>

              <p className="mt-1.5 mb-3 text-xs text-slate-600 dark:text-slate-400">
                Receive verified campaign highlights and impact updates.
              </p>

              {subscribed ? (
                <div className="flex items-center gap-2 rounded-lg border border-secondary/30 bg-secondary/10 px-3 py-2 text-xs font-medium text-secondary dark:text-emerald-400">
                  <CheckCircleIcon className="h-4 w-4 shrink-0" />
                  <span>Subscribed — we will share verified impact updates.</span>
                </div>
              ) : (
                <form onSubmit={handleSubscribe} className="flex flex-col gap-2 min-[380px]:flex-row min-[380px]:items-center">
                  <input
                    type="email"
                    placeholder={t('footer.emailPlaceholder')}
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    required
                    aria-label="Email address for newsletter"
                    className="h-11 min-w-0 flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 text-base text-slate-950 placeholder:text-slate-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white sm:h-10 sm:text-sm"
                  />
                  <button
                    type="submit"
                    className="inline-flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-primary px-4 text-xs font-semibold text-white transition-colors hover:bg-primary-dark whitespace-nowrap sm:h-10 sm:px-3.5"
                  >
                    <span>{t('footer.subscribe')}</span>
                    <ArrowRightIcon className="h-3.5 w-3.5" />
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* Slim Bottom Bar */}
        <div className="flex flex-col items-center justify-between gap-2.5 border-t border-slate-200 py-4 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400 sm:flex-row">
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
            <span>{t('footer.copyright')}</span>
            <Link to="/privacy" className="transition-colors hover:text-slate-950 dark:hover:text-white">
              {t('footer.privacy')}
            </Link>
            <Link to="/terms" className="transition-colors hover:text-slate-950 dark:hover:text-white">
              {t('footer.terms')}
            </Link>
          </div>
          <span className="font-medium text-slate-500 dark:text-slate-400">
            ZAAD · eDahab · Visa &amp; Mastercard · Bank Transfer
          </span>
        </div>
      </div>
    </footer>
  )
}
