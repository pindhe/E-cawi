import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useQuery } from '@tanstack/react-query'
import { motion, AnimatePresence } from 'framer-motion'
import SearchBar from '@/components/campaigns/SearchBar'
import Button from '@/components/ui/Button'
import { useCreateCampaignModal } from '@/contexts/CreateCampaignModalContext'
import { useAuth } from '@/contexts/AuthContext'
import { getCampaigns, getPublicStats } from '@/services/campaignService'
import { formatCompactStat } from '@/lib/utils'
import { COMMUNITY_BG_SLIDES } from '@/assets/communityImages'
import type { Campaign } from '@/types'

export default function HeroSection() {
  const { t } = useTranslation()
  const { openCreateModal } = useCreateCampaignModal()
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
    <section className="relative min-h-[85vh] flex items-center overflow-hidden">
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

        <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/60 to-black/45" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-black/40" />
        <div className="absolute inset-0 bg-primary/15 mix-blend-multiply" />

        {campaign && (
          <motion.div
            key={`campaign-${campaign.slug}`}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="absolute bottom-8 left-4 z-10 max-w-md sm:left-8"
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

      <div className="pointer-events-none absolute top-20 right-10 h-64 w-64 rounded-full bg-primary/20 blur-3xl" />
      <div className="pointer-events-none absolute bottom-20 left-10 h-80 w-80 rounded-full bg-secondary/20 blur-3xl" />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-20 text-center sm:px-6 lg:px-8 lg:py-28">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-sm text-white/90 backdrop-blur-md"
        >
          <span className="h-2 w-2 animate-pulse rounded-full bg-primary" />
          East Africa&apos;s #1 Crowdfunding Platform
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.6 }}
          className="mb-6 text-4xl font-bold leading-tight text-white sm:text-5xl lg:text-7xl"
        >
          {t('hero.title')}
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          className="mx-auto mb-10 max-w-2xl text-lg leading-relaxed text-white/85 sm:text-xl"
        >
          {t('hero.subtitle')}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mb-8 [&_input]:border-white/30 [&_input]:bg-white/95 [&_input]:text-gray-900 [&_input]:placeholder:text-gray-400"
        >
          <SearchBar large />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mb-16 flex flex-wrap justify-center gap-4"
        >
          <Link to="/search">
            <Button size="lg" className="min-w-[180px]">{t('hero.cta')}</Button>
          </Link>
          {isAuthenticated && (
            <Button size="lg" variant="outline" className="min-w-[180px] !border-white !text-white hover:!bg-white hover:!text-primary" onClick={openCreateModal}>
              {t('hero.create')}
            </Button>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mx-auto grid max-w-3xl grid-cols-2 gap-4 md:grid-cols-4"
        >
          {statItems.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.55 + i * 0.08 }}
              className="rounded-2xl border border-white/20 bg-white/10 p-5 backdrop-blur-md transition-colors hover:bg-white/15"
            >
              <div className="text-2xl font-bold text-white sm:text-3xl">{stat.value}</div>
              <div className="mt-1 text-sm text-white/70">{stat.label}</div>
            </motion.div>
          ))}
        </motion.div>

        <div className="mt-10 flex justify-center gap-2">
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
