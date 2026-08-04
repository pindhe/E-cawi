import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useQuery } from '@tanstack/react-query'
import { motion, AnimatePresence } from 'framer-motion'
import SearchBar from '@/components/campaigns/SearchBar'
import Button from '@/components/ui/Button'
import { getCampaigns, getPublicStats } from '@/services/campaignService'
import { formatCompactStat, getCampaignHeroImage } from '@/lib/utils'
import type { Campaign } from '@/types'

interface HeroSlide {
  url: string
  alt: string
  slug?: string
  title?: string
  category?: string
  raised?: number
  progress?: number
}

const FALLBACK_SLIDES: HeroSlide[] = [
  {
    url: 'https://images.unsplash.com/photo-1532629345422-7515f3d4bb93?w=1920&q=80&auto=format&fit=crop',
    alt: 'Community hands together',
  },
  {
    url: 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?w=1920&q=80&auto=format&fit=crop',
    alt: 'Helping children',
  },
  {
    url: 'https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?w=1920&q=80&auto=format&fit=crop',
    alt: 'Community support',
  },
  {
    url: 'https://images.unsplash.com/photo-1593113598332-c288282e2963?w=1920&q=80&auto=format&fit=crop',
    alt: 'Charity and giving',
  },
]

function buildHeroSlides(campaigns: Campaign[]): HeroSlide[] {
  const seen = new Set<string | number>()
  const slides: HeroSlide[] = []

  for (const campaign of campaigns) {
    if (seen.has(campaign.id)) continue
    seen.add(campaign.id)
    slides.push({
      url: getCampaignHeroImage(campaign),
      alt: campaign.title,
      slug: campaign.slug,
      title: campaign.title,
      category: campaign.category?.name,
      raised: campaign.raised_amount,
      progress: campaign.progress_percentage,
    })
    if (slides.length >= 6) break
  }

  return slides
}

async function fetchHeroCampaigns(): Promise<Campaign[]> {
  const [featured, emergency, trending] = await Promise.all([
    getCampaigns({ featured: true, page_size: 6 }),
    getCampaigns({ emergency: true, page_size: 6 }),
    getCampaigns({ ordering: '-raised_amount', page_size: 6 }),
  ])

  const merged: Campaign[] = []
  const seen = new Set<string | number>()

  for (const campaign of [...featured.results, ...emergency.results, ...trending.results]) {
    if (seen.has(campaign.id)) continue
    seen.add(campaign.id)
    merged.push(campaign)
    if (merged.length >= 6) break
  }

  return merged
}

export default function HeroSection() {
  const { t } = useTranslation()
  const [activeIndex, setActiveIndex] = useState(0)

  const { data: campaigns = [] } = useQuery({
    queryKey: ['hero-campaigns'],
    queryFn: fetchHeroCampaigns,
    staleTime: 5 * 60 * 1000,
  })

  const { data: stats } = useQuery({
    queryKey: ['public-stats'],
    queryFn: getPublicStats,
    staleTime: 5 * 60 * 1000,
  })

  const slides = useMemo(() => {
    const dynamicSlides = buildHeroSlides(campaigns)
    return dynamicSlides.length > 0 ? dynamicSlides : FALLBACK_SLIDES
  }, [campaigns])

  const statItems = useMemo(() => [
    { label: 'Campaigns', value: stats ? formatCompactStat(stats.total_campaigns) : '—' },
    { label: 'Raised', value: stats ? formatCompactStat(stats.total_raised, 'currency') : '—' },
    { label: 'Donors', value: stats ? formatCompactStat(stats.total_donors) : '—' },
    { label: 'Cities', value: stats ? String(stats.total_cities) : '—' },
  ], [stats])

  useEffect(() => {
    setActiveIndex(0)
  }, [slides.length])

  useEffect(() => {
    if (slides.length <= 1) return undefined
    const timer = setInterval(() => {
      setActiveIndex(prev => (prev + 1) % slides.length)
    }, 6000)
    return () => clearInterval(timer)
  }, [slides.length])

  const activeSlide = slides[activeIndex]

  return (
    <section className="relative min-h-[85vh] flex items-center overflow-hidden">
      <div className="absolute inset-0">
        <AnimatePresence mode="sync">
          <motion.div
            key={activeIndex}
            initial={{ opacity: 0, scale: 1.08 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.2, ease: 'easeOut' }}
            className="absolute inset-0"
          >
            <img
              src={activeSlide.url}
              alt={activeSlide.alt}
              className="w-full h-full object-cover"
              loading={activeIndex === 0 ? 'eager' : 'lazy'}
            />
          </motion.div>
        </AnimatePresence>

        <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/55 to-black/40" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/30" />
        <div className="absolute inset-0 bg-primary/20 mix-blend-multiply" />

        {activeSlide.slug && activeSlide.title && (
          <motion.div
            key={`campaign-${activeSlide.slug}`}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="absolute bottom-8 left-4 sm:left-8 z-10 max-w-md"
          >
            <Link
              to={`/campaigns/${activeSlide.slug}`}
              className="group block bg-black/40 backdrop-blur-md border border-white/20 rounded-2xl p-4 hover:bg-black/55 transition-colors"
            >
              {activeSlide.category && (
                <span className="text-xs font-medium uppercase tracking-wide text-primary">
                  {activeSlide.category}
                </span>
              )}
              <p className="text-white font-semibold mt-1 line-clamp-2 group-hover:text-primary transition-colors">
                {activeSlide.title}
              </p>
              {activeSlide.raised != null && activeSlide.progress != null && (
                <p className="text-sm text-white/70 mt-2">
                  {formatCompactStat(activeSlide.raised, 'currency')} raised · {activeSlide.progress}% funded
                </p>
              )}
            </Link>
          </motion.div>
        )}
      </div>

      <div className="absolute top-20 right-10 w-64 h-64 bg-primary/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-20 left-10 w-80 h-80 bg-secondary/20 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28 text-center">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-white/90 text-sm mb-6"
        >
          <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
          Somaliland's #1 Crowdfunding Platform
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.6 }}
          className="text-4xl sm:text-5xl lg:text-7xl font-bold mb-6 text-white leading-tight"
        >
          {t('hero.title')}
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          className="text-lg sm:text-xl text-white/80 max-w-2xl mx-auto mb-10 leading-relaxed"
        >
          {t('hero.subtitle')}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mb-8 [&_input]:bg-white/95 [&_input]:border-white/30 [&_input]:text-gray-900 [&_input]:placeholder:text-gray-400"
        >
          <SearchBar large />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="flex flex-wrap justify-center gap-4 mb-16"
        >
          <Link to="/search">
            <Button size="lg" className="min-w-[180px]">{t('hero.cta')}</Button>
          </Link>
          <Link to="/campaigns/create">
            <Button size="lg" variant="outline" className="min-w-[180px] !border-white !text-white hover:!bg-white hover:!text-primary">
              {t('hero.create')}
            </Button>
          </Link>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto"
        >
          {statItems.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.55 + i * 0.08 }}
              className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-5 hover:bg-white/15 transition-colors"
            >
              <div className="text-2xl sm:text-3xl font-bold text-white">{stat.value}</div>
              <div className="text-sm text-white/70 mt-1">{stat.label}</div>
            </motion.div>
          ))}
        </motion.div>

        {slides.length > 1 && (
          <div className="flex justify-center gap-2 mt-10">
            {slides.map((slide, i) => (
              <button
                key={slide.slug ?? slide.url}
                type="button"
                onClick={() => setActiveIndex(i)}
                aria-label={slide.title ? `View ${slide.title}` : `Slide ${i + 1}`}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  i === activeIndex ? 'w-8 bg-primary' : 'w-2 bg-white/40 hover:bg-white/60'
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
