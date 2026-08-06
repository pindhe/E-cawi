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

function FooterLink({ to, children, onClick }: { to?: string; children: React.ReactNode; onClick?: () => void }) {
  if (onClick) {
    return (
      <li>
        <button
          type="button"
          onClick={onClick}
          className="group inline-flex items-center gap-1.5 text-sm text-gray-600 transition-colors hover:text-primary dark:text-gray-400 dark:hover:text-primary"
        >
          <ArrowRightIcon className="h-3 w-3 -translate-x-1 opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100" />
          <span className="transition-transform group-hover:translate-x-0.5">{children}</span>
        </button>
      </li>
    )
  }
  return (
    <li>
      <Link
        to={to!}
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
    href: 'https://www.facebook.com/pindhe2k/',
    icon: (
      <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden>
        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
      </svg>
    ),
  },
  {
    label: 'LinkedIn',
    href: 'https://www.linkedin.com/in/nour-pindhe-44b711312/',
    icon: (
      <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden>
        <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
      </svg>
    ),
  },
  {
    label: 'GitHub',
    href: 'https://github.com/pindhe/ilacaawi',
    icon: (
      <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden>
        <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
      </svg>
    ),
  },
]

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

  return (
    <footer className="relative mt-auto border-t border-gray-200 bg-gray-50 dark:border-gray-800 dark:bg-gray-950">
      <div className="h-1 bg-gradient-to-r from-primary via-brand-heart to-secondary" aria-hidden />

      <div className="mx-auto max-w-7xl px-4 safe-x sm:px-6 lg:px-8">
        {/* Main grid */}
        <div className="grid grid-cols-1 gap-10 py-10 sm:gap-12 sm:py-14 md:grid-cols-2 lg:grid-cols-12 lg:gap-10">
          {/* Brand */}
          <div className="lg:col-span-4">
            <Logo size="md" showTagline linkTo="/" className="mb-5" />
            <p className="mb-6 max-w-sm text-sm leading-relaxed text-gray-600 dark:text-gray-400">
              {t('footer.description')}
            </p>

            <ul className="mb-6 space-y-3 text-sm text-gray-600 dark:text-gray-400">
              <li className="flex items-start gap-3">
                <MapPinIcon className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <span>Hargeisa, East Africa</span>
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
          <div className="lg:col-span-3">
            <FooterHeading>{t('footer.quickLinks')}</FooterHeading>
            <ul className="space-y-3">
              {quickLinks.map(link => (
                <FooterLink key={link.to} to={link.to}>{link.label}</FooterLink>
              ))}
            </ul>
          </div>

          {/* Newsletter */}
          <div className="lg:col-span-5">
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
