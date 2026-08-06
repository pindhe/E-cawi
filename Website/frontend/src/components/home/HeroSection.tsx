import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useQuery } from '@tanstack/react-query'
import { motion, AnimatePresence } from 'framer-motion'
import SearchBar from '@/components/campaigns/SearchBar'
import Button from '@/components/ui/Button'
import { useOpenCreateCampaignFromHere } from '@/hooks/useOpenCreateCampaignFromHere'
import { useAuth } from '@/contexts/AuthContext'
import { getCampaigns, getPublicStats } from '@/services/campaignService'
import { formatCompactStat } from '@/lib/utils'
import { COMMUNITY_BG_SLIDES } from '@/assets/communityImages'
import type { Campaign } from '@/types'

export default function HeroSection() {
  const { t } = useTranslation()
  const openCreateModal = useOpenCreateCampaignFromHere()
  const { isAuthenticated } = useAuth()
  const [activeIndex, setActiveIndex] = useState(0)

  const { data: featuredCampaign } = useQuery({
    queryKey: ['hero-featured-campaign'],
    queryFn: async () => {
      const data = await getCampaigns({ featured: true, page_size: 1 })
      return data.results[0] ?? null
    },
    staleTime: 5 * 60 * 1000,
  })

  const { data: stats } = useQuery({
    queryKey: ['public-stats'],
    queryFn: getPublicStats,
    staleTime: 5 * 60 * 1000,
  })

  const slides = COMMUNITY_BG_SLIDES

  const statItems = useMemo(() => [
    { label: 'Campaigns', value: stats ? formatCompactStat(stats.total_campaigns) : '—' },
    { label: 'Raised', value: stats ? formatCompactStat(stats.total_raised, 'currency') : '—' },
    { label: 'Donors', value: stats ? formatCompactStat(stats.total_donors) : '—' },
    { label: 'Cities', value: stats ? String(stats.total_cities) : '—' },
  ], [stats])

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIndex(prev => (prev + 1) % slides.length)
    }, 6000)
    return () => clearInterval(timer)
  }, [slides.length])

  const activeSlide = slides[activeIndex]
  const campaign = featuredCampaign as Campaign | null | undefined

  return (
    <section className="relative flex min-h-[72vh] items-center overflow-hidden sm:min-h-[80vh] lg:min-h-[85vh]">
      <div className="absolute inset-0">
        <AnimatePresence mode="sync">
          <motion.div
            key={activeIndex}
            initial={{ opacity: 0, scale: 1.06 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.2, ease: 'easeOut' }}
            className="absolute inset-0"
          >
            <img
              src={activeSlide.url}
              alt={activeSlide.alt}
              className="h-full w-full object-cover object-center"
              loading={activeIndex === 0 ? 'eager' : 'lazy'}
            />
          </motion.div>
        </AnimatePresence>

        <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/65 to-black/50" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/45" />
        <div className="absolute inset-0 bg-primary/15 mix-blend-multiply" />

        {campaign && (
          <motion.div
            key={`campaign-${campaign.slug}`}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="absolute bottom-24 left-3 z-10 hidden max-w-md sm:left-8 md:block"
          >
            <Link
              to={`/campaigns/${campaign.slug}`}
              className="group block rounded-2xl border border-white/20 bg-black/45 p-4 backdrop-blur-md transition-colors hover:bg-black/60"
            >
              <span className="text-xs font-medium uppercase tracking-wide text-primary">
                Featured Campaign
              </span>
              <p className="mt-1 line-clamp-2 font-semibold text-white transition-colors group-hover:text-primary">
                {campaign.title}
              </p>
              <p className="mt-2 text-sm text-white/70">
                {formatCompactStat(campaign.raised_amount, 'currency')} raised · {campaign.progress_percentage}% funded
              </p>
            </Link>
          </motion.div>
        )}
      </div>

      <div className="pointer-events-none absolute top-16 right-4 h-40 w-40 rounded-full bg-primary/20 blur-3xl sm:top-20 sm:right-10 sm:h-64 sm:w-64" />
      <div className="pointer-events-none absolute bottom-16 left-4 h-48 w-48 rounded-full bg-secondary/20 blur-3xl sm:bottom-20 sm:left-10 sm:h-80 sm:w-80" />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-14 text-center safe-x sm:px-6 sm:py-20 lg:px-8 lg:py-28">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-4 inline-flex max-w-full items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs text-white/90 backdrop-blur-md sm:mb-6 sm:px-4 sm:text-sm"
        >
          <span className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-primary" />
          <span className="truncate">East Africa&apos;s #1 Crowdfunding Platform</span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.6 }}
          className="mb-4 text-3xl font-bold leading-tight text-white sm:mb-6 sm:text-5xl lg:text-7xl"
        >
          {t('hero.title')}
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          className="mx-auto mb-8 max-w-2xl px-1 text-base leading-relaxed text-white/85 sm:mb-10 sm:text-xl"
        >
          {t('hero.subtitle')}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="pointer-events-auto mx-auto mb-8 max-w-2xl px-1 [&_input]:border-white/30 [&_input]:bg-white/95 [&_input]:text-gray-900 [&_input]:placeholder:text-gray-400"
        >
          <SearchBar large />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="pointer-events-auto mx-auto mb-10 flex w-full max-w-md flex-col gap-3 px-1 sm:mb-16 sm:max-w-none sm:flex-row sm:flex-wrap sm:justify-center sm:gap-4"
        >
          <Link to="/search" className="w-full sm:w-auto">
            <Button size="lg" fullWidth className="sm:min-w-[180px] sm:w-auto">{t('hero.cta')}</Button>
          </Link>
          {isAuthenticated ? (
            <Button
              size="lg"
              variant="outline"
              fullWidth
              className="sm:min-w-[180px] sm:w-auto !border-white !text-white hover:!bg-white hover:!text-primary"
              onClick={openCreateModal}
            >
              {t('hero.create')}
            </Button>
          ) : (
            <Link to="/register" className="w-full sm:w-auto">
              <Button
                size="lg"
                variant="outline"
                fullWidth
                className="sm:min-w-[180px] sm:w-auto !border-white !text-white hover:!bg-white hover:!text-primary"
              >
                {t('hero.create')}
              </Button>
            </Link>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mx-auto grid max-w-3xl grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4"
        >
          {statItems.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.55 + i * 0.08 }}
              className="rounded-xl border border-white/20 bg-white/10 p-3 backdrop-blur-md transition-colors hover:bg-white/15 sm:rounded-2xl sm:p-5"
            >
              <div className="text-xl font-bold text-white sm:text-3xl">{stat.value}</div>
              <div className="mt-0.5 text-xs text-white/70 sm:mt-1 sm:text-sm">{stat.label}</div>
            </motion.div>
          ))}
        </motion.div>

        <div className="mt-8 flex justify-center gap-2 sm:mt-10">
          {slides.map((slide, i) => (
            <button
              key={slide.url}
              type="button"
              onClick={() => setActiveIndex(i)}
              aria-label={`Background slide ${i + 1}`}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                i === activeIndex ? 'w-8 bg-primary' : 'w-2 bg-white/40 hover:bg-white/60'
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
