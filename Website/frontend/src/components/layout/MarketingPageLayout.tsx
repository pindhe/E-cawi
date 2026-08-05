import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ChevronRightIcon, HomeIcon } from '@heroicons/react/24/outline'
import SEOHead from '@/components/layout/SEOHead'
import { cn } from '@/lib/utils'
import { COMMUNITY_BG_PRIMARY } from '@/assets/communityImages'

interface Breadcrumb {
  label: string
  to?: string
}

interface MarketingPageLayoutProps {
  title: string
  subtitle?: string
  seoTitle?: string
  seoDescription?: string
  breadcrumbs?: Breadcrumb[]
  children: ReactNode
  wide?: boolean
  heroExtra?: ReactNode
}

export default function MarketingPageLayout({
  title,
  subtitle,
  seoTitle,
  seoDescription,
  breadcrumbs,
  children,
  wide = false,
  heroExtra,
}: MarketingPageLayoutProps) {
  return (
    <>
      <SEOHead title={seoTitle ?? title} description={seoDescription} />
      <section className="relative overflow-hidden border-b border-gray-200 dark:border-gray-800">
        <img
          src={COMMUNITY_BG_PRIMARY}
          alt=""
          className="absolute inset-0 h-full w-full object-cover object-center opacity-40 dark:opacity-25"
          aria-hidden
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/90 via-white/85 to-primary/10 dark:from-gray-950/95 dark:via-gray-950/90 dark:to-primary/15" aria-hidden />
        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
          {breadcrumbs && breadcrumbs.length > 0 && (
            <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-1.5 text-sm text-gray-500 dark:text-gray-400">
              <Link to="/" className="inline-flex items-center gap-1 transition-colors hover:text-primary">
                <HomeIcon className="h-4 w-4" />
                Home
              </Link>
              {breadcrumbs.map((crumb, i) => (
                <span key={crumb.label} className="inline-flex items-center gap-1.5">
                  <ChevronRightIcon className="h-3.5 w-3.5" />
                  {crumb.to && i < breadcrumbs.length - 1 ? (
                    <Link to={crumb.to} className="transition-colors hover:text-primary">{crumb.label}</Link>
                  ) : (
                    <span className="font-medium text-gray-900 dark:text-white">{crumb.label}</span>
                  )}
                </span>
              ))}
            </nav>
          )}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="max-w-3xl"
          >
            <h1 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl lg:text-5xl dark:text-white">
              {title}
            </h1>
            {subtitle && (
              <p className="mt-4 text-lg leading-relaxed text-gray-600 dark:text-gray-400">
                {subtitle}
              </p>
            )}
            {heroExtra && <div className="mt-8">{heroExtra}</div>}
          </motion.div>
        </div>
        <div className="h-1 bg-gradient-to-r from-primary via-brand-heart to-secondary" aria-hidden />
      </section>
      <div className={cn('mx-auto px-4 py-12 sm:px-6 lg:px-8 lg:py-16', wide ? 'max-w-7xl' : 'max-w-5xl')}>
        {children}
      </div>
    </>
  )
}

interface SectionBlockProps {
  title: string
  children: ReactNode
  id?: string
  className?: string
}

export function SectionBlock({ title, children, id, className }: SectionBlockProps) {
  return (
    <motion.section
      id={id}
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.4 }}
      className={cn('scroll-mt-28', className)}
    >
      <h2 className="mb-4 text-xl font-bold text-gray-900 dark:text-white sm:text-2xl">{title}</h2>
      <div className="prose prose-gray max-w-none dark:prose-invert prose-headings:scroll-mt-28 prose-p:text-gray-600 dark:prose-p:text-gray-400 prose-li:text-gray-600 dark:prose-li:text-gray-400">
        {children}
      </div>
    </motion.section>
  )
}

export function PageCTA({ title, description, primaryLabel, primaryTo, secondaryLabel, secondaryTo }: {
  title: string
  description: string
  primaryLabel: string
  primaryTo: string
  secondaryLabel?: string
  secondaryTo?: string
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="mt-16 overflow-hidden rounded-2xl bg-gradient-to-br from-primary via-brand-heart to-secondary p-8 text-center text-white sm:p-10"
    >
      <h3 className="text-2xl font-bold">{title}</h3>
      <p className="mx-auto mt-3 max-w-xl text-white/85">{description}</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link
          to={primaryTo}
          className="inline-flex items-center rounded-xl bg-white px-6 py-3 text-sm font-semibold text-primary shadow-lg transition hover:bg-white/95"
        >
          {primaryLabel}
        </Link>
        {secondaryLabel && secondaryTo && (
          <Link
            to={secondaryTo}
            className="inline-flex items-center rounded-xl border-2 border-white/40 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
          >
            {secondaryLabel}
          </Link>
        )}
      </div>
    </motion.div>
  )
}
