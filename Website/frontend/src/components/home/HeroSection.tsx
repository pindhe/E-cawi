import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useQuery } from '@tanstack/react-query'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ArrowRightIcon,
  CheckBadgeIcon,
  MapPinIcon,
  ShieldCheckIcon,
} from '@heroicons/react/24/outline'
import SearchBar from '@/components/campaigns/SearchBar'
import Button from '@/components/ui/Button'
import ProgressBar from '@/components/ui/ProgressBar'
import { useOpenCreateCampaignFromHere } from '@/hooks/useOpenCreateCampaignFromHere'
import { useAuth } from '@/contexts/AuthContext'
import { getCampaigns } from '@/services/campaignService'
import { formatCurrency } from '@/lib/utils'
import { HERO_EDUCATION_IMAGE, HERO_FEATURE_IMAGE } from '@/assets/communityImages'
import type { Campaign } from '@/types'

const HERO_FRAMES = [
  {
    url: HERO_FEATURE_IMAGE,
    alt: 'Doctors and community leaders meeting families outside Hargeisa Community Health Center',
    label: 'Hargeisa Medical Outreach',
  },
  {
    url: HERO_EDUCATION_IMAGE,
    alt: 'Students smiling inside a sunlit newly built primary school classroom',
    label: 'Burao School Rebuild',
  },
]

export default function HeroSection() {
  const { t } = useTranslation()
  const openCreateModal = useOpenCreateCampaignFromHere()
  const { isAuthenticated } = useAuth()
  const [frameIndex, setFrameIndex] = useState(0)

  const { data: featuredCampaign, isLoading: featuredLoading } = useQuery({
    queryKey: ['hero-featured-campaign'],
    queryFn: async () => {
      const data = await getCampaigns({ featured: true, page_size: 1 })
      return data.results[0] ?? null
    },
    staleTime: 5 * 60 * 1000,
  })

  useEffect(() => {
    const timer = setInterval(() => {
      setFrameIndex(prev => (prev + 1) % HERO_FRAMES.length)
    }, 7000)
    return () => clearInterval(timer)
  }, [])

  const campaign = featuredCampaign as Campaign | null | undefined
  const activeFrame = HERO_FRAMES[frameIndex]

  return (
    <section className="relative border-b border-slate-200/80 bg-[#fafaf9] dark:border-slate-800/80 dark:bg-[#090d16]">
      <div className="mx-auto max-w-7xl px-4 pt-6 pb-8 sm:px-6 sm:pt-12 sm:pb-14 lg:px-8 lg:pt-16 lg:pb-16 safe-x">
        <div className="grid grid-cols-1 items-center gap-8 sm:gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: Proposition, Search & Primary CTA */}
          <div className="lg:col-span-6">
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="mb-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-primary sm:text-sm"
            >
              <ShieldCheckIcon className="h-4 w-4 shrink-0" />
              <span>East Africa Crowdfunding · Verified Local Relief</span>
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.06, duration: 0.45 }}
              className="font-display text-3xl font-extrabold tracking-tight text-slate-950 dark:text-white sm:text-5xl lg:text-[3.35rem] lg:leading-[1.08]"
            >
              {t('hero.title')}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.12, duration: 0.45 }}
              className="mt-4 max-w-xl text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:mt-5 sm:text-lg"
            >
              {t('hero.subtitle')}
            </motion.p>

            {/* Quick Campaign Search */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.18, duration: 0.45 }}
              className="mt-7 max-w-xl"
            >
              <SearchBar />
            </motion.div>

            {/* Primary & Secondary Actions */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.24, duration: 0.45 }}
              className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4"
            >
              <Link to="/search" className="w-full sm:w-auto">
                <Button size="lg" fullWidth className="sm:w-auto sm:min-w-[190px]">
                  <span>{t('hero.cta')}</span>
                  <ArrowRightIcon className="h-4 w-4 shrink-0" />
                </Button>
              </Link>

              {isAuthenticated ? (
                <Button
                  size="lg"
                  variant="outline"
                  fullWidth
                  className="sm:w-auto sm:min-w-[180px]"
                  onClick={openCreateModal}
                >
                  {t('hero.create')}
                </Button>
              ) : (
                <Link to="/register" className="w-full sm:w-auto">
                  <Button size="lg" variant="outline" fullWidth className="sm:w-auto sm:min-w-[180px]">
                    {t('hero.create')}
                  </Button>
                </Link>
              )}
            </motion.div>

            {/* Unboxed Metadata & Supported Rails */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.32, duration: 0.45 }}
              className="mt-6 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-slate-500 dark:text-slate-400 sm:text-sm"
            >
              <span>0% Platform Fee</span>
              <span aria-hidden>·</span>
              <span>ZAAD &amp; eDahab</span>
              <span aria-hidden>·</span>
              <span>Visa &amp; Mastercard</span>
              <span aria-hidden>·</span>
              <span>Document-Verified Causes</span>
            </motion.div>
          </div>

          {/* Right Column: Editorial Photography + Docked Featured Campaign */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.14, duration: 0.5 }}
            className="lg:col-span-6"
          >
            <div className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-slate-900 shadow-2xl shadow-slate-950/10 dark:border-slate-800 dark:shadow-black/50">
              <div className="relative aspect-[16/10] w-full sm:aspect-[16/11] lg:aspect-[5/4]">
                <AnimatePresence mode="sync">
                  <motion.img
                    key={activeFrame.url}
                    src={activeFrame.url}
                    alt={activeFrame.alt}
                    initial={{ opacity: 0, scale: 1.03 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.9, ease: 'easeOut' }}
                    className="absolute inset-0 h-full w-full object-cover object-center"
                    loading="eager"
                  />
                </AnimatePresence>

                <div
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-transparent"
                  aria-hidden
                />

                {/* Top-right frame selector */}
                <div className="absolute top-3 right-3 z-10 flex items-center gap-1.5 rounded-lg bg-slate-950/55 p-1.5 backdrop-blur-md">
                  {HERO_FRAMES.map((frame, i) => (
                    <button
                      key={frame.label}
                      type="button"
                      onClick={() => setFrameIndex(i)}
                      aria-label={`Show ${frame.label}`}
                      className={`h-2 rounded-full transition-all duration-300 ${
                        i === frameIndex ? 'w-6 bg-white' : 'w-2.5 bg-white/45 hover:bg-white/75'
                      }`}
                    />
                  ))}
                </div>

                {/* Docked Featured Campaign Spotlight (Overlay on sm+ / stacked below on < sm) */}
                <div className="hidden sm:block sm:absolute sm:inset-x-5 sm:bottom-5 sm:z-10">
                  {featuredLoading ? (
                    <div className="rounded-xl border border-white/15 bg-white/95 p-4 backdrop-blur-md dark:bg-slate-900/95">
                      <div className="h-3 w-28 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
                      <div className="mt-2.5 h-5 w-3/4 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
                      <div className="mt-3 h-2 w-full animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
                    </div>
                  ) : campaign ? (
                    <Link
                      to={`/campaigns/${campaign.slug}`}
                      className="group block rounded-xl border border-slate-200/80 bg-white/95 p-5 shadow-xl backdrop-blur-md transition-all hover:bg-white dark:border-slate-700/80 dark:bg-slate-900/95 dark:hover:bg-slate-900"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                        <span className="inline-flex items-center gap-1.5 font-semibold uppercase tracking-wider text-primary">
                          {campaign.is_verified && (
                            <CheckBadgeIcon className="h-4 w-4 text-secondary" />
                          )}
                          <span>Featured Campaign</span>
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MapPinIcon className="h-3.5 w-3.5" />
                          <span>{campaign.city || campaign.location}</span>
                        </span>
                      </div>

                      <h2 className="mt-1.5 font-display text-lg font-bold text-slate-950 transition-colors group-hover:text-primary dark:text-white line-clamp-1">
                        {campaign.title}
                      </h2>

                      <div className="mt-3">
                        <ProgressBar value={campaign.progress_percentage} />
                      </div>

                      <div className="mt-2.5 flex items-center justify-between gap-3 text-sm tabular-nums">
                        <div className="text-slate-600 dark:text-slate-300">
                          <span className="font-bold text-slate-950 dark:text-white">
                            {formatCurrency(campaign.raised_amount)}
                          </span>{' '}
                          raised of {formatCurrency(campaign.goal_amount)}
                        </div>
                        <span className="inline-flex items-center gap-1 font-semibold text-primary whitespace-nowrap">
                          <span>Donate</span>
                          <ArrowRightIcon className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                        </span>
                      </div>
                    </Link>
                  ) : null}
                </div>
              </div>

              {/* Mobile Stacked Spotlight Card */}
              <div className="border-t border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 sm:hidden">
                {featuredLoading ? (
                  <div>
                    <div className="h-3 w-28 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
                    <div className="mt-2.5 h-5 w-3/4 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
                    <div className="mt-3 h-2 w-full animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
                  </div>
                ) : campaign ? (
                  <Link to={`/campaigns/${campaign.slug}`} className="group block">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                      <span className="inline-flex items-center gap-1.5 font-semibold uppercase tracking-wider text-primary">
                        {campaign.is_verified && (
                          <CheckBadgeIcon className="h-4 w-4 text-secondary" />
                        )}
                        <span>Featured Campaign</span>
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPinIcon className="h-3.5 w-3.5" />
                        <span>{campaign.city || campaign.location}</span>
                      </span>
                    </div>

                    <h2 className="mt-1.5 font-display text-base font-bold text-slate-950 transition-colors group-hover:text-primary dark:text-white line-clamp-1">
                      {campaign.title}
                    </h2>

                    <div className="mt-2.5">
                      <ProgressBar value={campaign.progress_percentage} />
                    </div>

                    <div className="mt-2.5 flex items-center justify-between gap-3 text-xs tabular-nums">
                      <div className="text-slate-600 dark:text-slate-300">
                        <span className="font-bold text-slate-950 dark:text-white">
                          {formatCurrency(campaign.raised_amount)}
                        </span>{' '}
                        raised of {formatCurrency(campaign.goal_amount)}
                      </div>
                      <span className="inline-flex items-center gap-1 font-semibold text-primary whitespace-nowrap">
                        <span>Donate</span>
                        <ArrowRightIcon className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </Link>
                ) : null}
              </div>
            </div>
          </motion.div>
        </div>

      </div>
    </section>
  )
}
