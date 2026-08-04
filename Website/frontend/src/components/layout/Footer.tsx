import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useState } from 'react'
import toast from 'react-hot-toast'
import {
  EnvelopeIcon,
  MapPinIcon,
  PhoneIcon,
  ArrowRightIcon,
} from '@heroicons/react/24/outline'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import Logo from '@/components/ui/Logo'

function SocialIcon({ label, children, href }: { label: string; children: React.ReactNode; href: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className="group flex h-10 w-10 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-500 transition-all duration-200 hover:border-primary hover:bg-primary hover:text-white hover:shadow-md hover:shadow-primary/20 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:hover:border-primary dark:hover:bg-primary dark:hover:text-white"
    >
      {children}
    </a>
  )
}

function FooterLink({ to, children }: { to: string; children: React.ReactNode }) {
  return (
    <li>
      <Link
        to={to}
        className="group inline-flex items-center gap-1.5 text-sm text-gray-600 transition-colors hover:text-primary dark:text-gray-400 dark:hover:text-primary"
      >
        <ArrowRightIcon className="h-3 w-3 -translate-x-1 opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100" />
        <span className="transition-transform group-hover:translate-x-0.5">{children}</span>
      </Link>
    </li>
  )
}

function FooterHeading({ children }: { children: React.ReactNode }) {
  return (
    <h4 className="mb-5 text-sm font-bold uppercase tracking-wider text-gray-900 dark:text-white">
      {children}
    </h4>
  )
}

const socialLinks = [
  {
    label: 'Facebook',
    href: 'https://facebook.com/caawi',
    icon: (
      <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden>
        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
      </svg>
    ),
  },
  {
    label: 'X (Twitter)',
    href: 'https://twitter.com/caawi',
    icon: (
      <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden>
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    ),
  },
  {
    label: 'Instagram',
    href: 'https://instagram.com/caawi',
    icon: (
      <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden>
        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
      </svg>
    ),
  },
  {
    label: 'Telegram',
    href: 'https://t.me/caawi',
    icon: (
      <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden>
        <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" />
      </svg>
    ),
  },
]

const paymentMethods = ['ZAAD', 'eDahab', 'Premier', 'Bank']

export default function Footer() {
  const { t } = useTranslation()
  const [email, setEmail] = useState('')

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault()
    if (!email.trim()) return
    toast.success(t('footer.subscribeSuccess'))
    setEmail('')
  }

  const quickLinks = [
    { to: '/about', label: t('nav.about') },
    { to: '/faq', label: t('footer.faq') },
    { to: '/help', label: t('footer.help') },
    { to: '/blog', label: t('footer.blog') },
    { to: '/privacy', label: t('footer.privacy') },
    { to: '/terms', label: t('footer.terms') },
  ]

  const campaignLinks = [
    { to: '/search?category=medical', label: t('footer.categories.medical') },
    { to: '/search?category=education', label: t('footer.categories.education') },
    { to: '/search?category=emergency', label: t('footer.categories.emergency') },
    { to: '/search?verified=true', label: t('footer.categories.verified') },
    { to: '/campaigns/create', label: t('nav.createCampaign') },
  ]

  return (
    <footer className="relative mt-auto border-t border-gray-200 bg-gray-50 dark:border-gray-800 dark:bg-gray-950">
      <div className="h-1 bg-gradient-to-r from-primary via-brand-heart to-secondary" aria-hidden />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Main grid */}
        <div className="grid grid-cols-1 gap-12 py-14 md:grid-cols-2 lg:grid-cols-12 lg:gap-10">
          {/* Brand */}
          <div className="lg:col-span-4">
            <Logo size="md" showTagline linkTo="/" className="mb-5" />
            <p className="mb-6 max-w-sm text-sm leading-relaxed text-gray-600 dark:text-gray-400">
              {t('footer.description')}
            </p>

            <ul className="mb-6 space-y-3 text-sm text-gray-600 dark:text-gray-400">
              <li className="flex items-start gap-3">
                <MapPinIcon className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <span>Hargeisa, Somaliland</span>
              </li>
              <li>
                <a
                  href="mailto:support@caawi.so"
                  className="flex items-center gap-3 transition-colors hover:text-primary"
                >
                  <EnvelopeIcon className="h-4 w-4 shrink-0 text-primary" />
                  support@caawi.so
                </a>
              </li>
              <li>
                <a
                  href="tel:+252634567890"
                  className="flex items-center gap-3 transition-colors hover:text-primary"
                >
                  <PhoneIcon className="h-4 w-4 shrink-0 text-primary" />
                  +252 63 456 7890
                </a>
              </li>
            </ul>

            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-500">
              {t('footer.followUs')}
            </p>
            <div className="flex flex-wrap gap-2.5">
              {socialLinks.map(social => (
                <SocialIcon key={social.label} label={social.label} href={social.href}>
                  {social.icon}
                </SocialIcon>
              ))}
            </div>
          </div>

          {/* Quick links */}
          <div className="lg:col-span-2">
            <FooterHeading>{t('footer.quickLinks')}</FooterHeading>
            <ul className="space-y-3">
              {quickLinks.map(link => (
                <FooterLink key={link.to} to={link.to}>{link.label}</FooterLink>
              ))}
            </ul>
          </div>

          {/* Campaigns */}
          <div className="lg:col-span-2">
            <FooterHeading>{t('nav.campaigns')}</FooterHeading>
            <ul className="space-y-3">
              {campaignLinks.map(link => (
                <FooterLink key={link.to} to={link.to}>{link.label}</FooterLink>
              ))}
            </ul>
          </div>

          {/* Newsletter */}
          <div className="lg:col-span-4">
            <FooterHeading>{t('footer.newsletter')}</FooterHeading>
            <p className="mb-4 text-sm text-gray-600 dark:text-gray-400">
              {t('footer.newsletterDesc')}
            </p>
            <form onSubmit={handleSubscribe} className="space-y-3">
              <Input
                type="email"
                placeholder={t('footer.emailPlaceholder')}
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                className="bg-white dark:bg-gray-900"
              />
              <Button type="submit" fullWidth size="md">
                {t('footer.subscribe')}
              </Button>
            </form>
          </div>
        </div>

        {/* Payment methods */}
        <div className="border-t border-gray-200 py-8 dark:border-gray-800">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
              {t('footer.paymentMethods')}
            </p>
            <div className="flex flex-wrap gap-2">
              {paymentMethods.map(method => (
                <span
                  key={method}
                  className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300"
                >
                  {method}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="flex flex-col items-center justify-between gap-4 border-t border-gray-200 py-6 text-sm text-gray-500 dark:border-gray-800 sm:flex-row">
          <p>{t('footer.copyright')}</p>
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
            <Link to="/privacy" className="transition-colors hover:text-primary">
              {t('footer.privacy')}
            </Link>
            <Link to="/terms" className="transition-colors hover:text-primary">
              {t('footer.terms')}
            </Link>
            <Link to="/contact" className="transition-colors hover:text-primary">
              {t('nav.contact')}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
