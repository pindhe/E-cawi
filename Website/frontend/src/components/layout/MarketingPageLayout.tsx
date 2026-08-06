import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ChevronRightIcon, HomeIcon } from '@heroicons/react/24/outline'
import SEOHead from '@/components/layout/SEOHead'
import { cn } from '@/lib/utils'
import { MARKETING_HERO_BG } from '@/assets/communityImages'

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
  heroImage?: string
}

function MarketingHeroDivider() {
  return (
    <div className="relative z-10 w-full" aria-hidden>
      {/* Wave transition into page background */}
      <svg
        className="relative block w-full text-white drop-shadow-sm dark:text-gray-950"
        viewBox="0 0 1440 48"
        preserveAspectRatio="none"
        style={{ height: '2.75rem' }}
      >
        <path
          fill="currentColor"
          d="M0,28 C360,48 720,12 1080,28 C1260,36 1380,32 1440,28 L1440,48 L0,48 Z"
        />
      </svg>

      {/* Accent line — slim gradient bar */}
      <div className="absolute inset-x-0 top-[42%] flex -translate-y-1/2 items-center justify-center gap-0 px-6 sm:gap-1 sm:px-12">
        <div className="hidden h-px flex-1 max-w-[120px] bg-gradient-to-r from-transparent to-primary/30 sm:block dark:to-primary/40" />
        <div className="flex items-center gap-1.5">
          <span className="h-1 w-1 rounded-full bg-primary/80" />
          <span className="h-[3px] w-16 rounded-full bg-gradient-to-r from-primary via-brand-heart to-secondary shadow-[0_0_10px_rgba(229,57,53,0.45)] sm:w-28" />
          <span className="h-1 w-1 rounded-full bg-secondary/80" />
        </div>
        <div className="hidden h-px flex-1 max-w-[120px] bg-gradient-to-l from-transparent to-secondary/30 sm:block dark:to-secondary/40" />
      </div>
    </div>
  )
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
  heroImage = MARKETING_HERO_BG,
}: MarketingPageLayoutProps) {
  return (
    <>
      <SEOHead title={seoTitle ?? title} description={seoDescription} />
      <section
        className={cn(
          'relative flex flex-col overflow-hidden',
          heroExtra ? 'min-h-[280px] sm:min-h-[360px]' : 'min-h-[200px] sm:min-h-[240px]',
        )}
      >
        {/* Background image — no white wash overlay */}
        <img
          src={heroImage}
          alt=""
          className="absolute inset-0 h-full w-full object-cover object-center"
          aria-hidden
        />

        <div className="relative mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center px-4 py-10 safe-x sm:px-6 sm:py-16 lg:px-8 lg:py-20">
          {breadcrumbs && breadcrumbs.length > 0 && (
            <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-1.5 text-sm text-gray-900 dark:text-white [text-shadow:0_1px_2px_rgba(255,255,255,0.8)] dark:[text-shadow:0_1px_3px_rgba(0,0,0,0.5)]">
              <Link to="/" className="inline-flex items-center gap-1 transition-colors hover:text-primary">
                <HomeIcon className="h-4 w-4" />
                Home
              </Link>
              {breadcrumbs.map((crumb, i) => (
                <span key={crumb.label} className="inline-flex items-center gap-1.5">
                  <ChevronRightIcon className="h-3.5 w-3.5 opacity-60" />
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
            className="max-w-4xl"
          >
            <h1 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl lg:text-5xl dark:text-white [text-shadow:0_1px_3px_rgba(255,255,255,0.9)] dark:[text-shadow:0_2px_8px_rgba(0,0,0,0.6)]">
              {title}
            </h1>
            {subtitle && (
              <p className="mt-3 max-w-2xl text-base leading-relaxed text-gray-800 dark:text-gray-100 sm:mt-4 sm:text-lg [text-shadow:0_1px_2px_rgba(255,255,255,0.85)] dark:[text-shadow:0_1px_4px_rgba(0,0,0,0.5)]">
                {subtitle}
              </p>
            )}
            {heroExtra && <div className="mt-8 max-w-3xl">{heroExtra}</div>}
          </motion.div>
        </div>

        <MarketingHeroDivider />
      </section>

      <div className={cn('relative mx-auto bg-white px-4 py-8 safe-x dark:bg-gray-950 sm:px-6 sm:py-12 lg:px-8 lg:py-16', wide ? 'max-w-7xl' : 'max-w-5xl')}>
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

export function PageCTA({ title, description, primaryLabel, primaryTo, primaryOnClick, secondaryLabel, secondaryTo, secondaryOnClick }: {
  title: string
  description: string
  primaryLabel: string
  primaryTo?: string
  primaryOnClick?: () => void
  secondaryLabel?: string
  secondaryTo?: string
  secondaryOnClick?: () => void
}) {
  const primaryClass = 'inline-flex items-center rounded-xl bg-white px-6 py-3 text-sm font-semibold text-primary shadow-lg transition hover:bg-white/95'
  const secondaryClass = 'inline-flex items-center rounded-xl border-2 border-white/40 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10'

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
        {primaryOnClick ? (
          <button type="button" onClick={primaryOnClick} className={primaryClass}>
            {primaryLabel}
          </button>
        ) : (
          <Link to={primaryTo!} className={primaryClass}>
            {primaryLabel}
          </Link>
        )}
        {secondaryLabel && (secondaryTo || secondaryOnClick) && (
          secondaryOnClick ? (
            <button type="button" onClick={secondaryOnClick} className={secondaryClass}>
              {secondaryLabel}
            </button>
          ) : (
            <Link to={secondaryTo!} className={secondaryClass}>
              {secondaryLabel}
            </Link>
          )
        )}
      </div>
    </motion.div>
  )
}

/** Glass stat chips for marketing page heroes */
export function HeroStatGrid({ stats }: { stats: { value: string; label: string }[] }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {stats.map(stat => (
        <div
          key={stat.label}
          className="rounded-xl border border-black/10 bg-black/25 px-4 py-3.5 text-center shadow-lg backdrop-blur-md dark:border-white/15 dark:bg-black/40"
        >
          <div className="text-xl font-bold text-primary sm:text-2xl drop-shadow-sm">{stat.value}</div>
          <div className="mt-0.5 text-xs font-medium text-white/90">{stat.label}</div>
        </div>
      ))}
    </div>
  )
}
