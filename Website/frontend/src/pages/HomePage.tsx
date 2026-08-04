import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { motion } from 'framer-motion'
import { ArrowRightIcon } from '@heroicons/react/24/outline'
import SEOHead from '@/components/layout/SEOHead'
import SearchBar from '@/components/campaigns/SearchBar'
import CampaignGrid from '@/components/campaigns/CampaignGrid'
import CategoryFilter from '@/components/campaigns/CategoryFilter'
import Button from '@/components/ui/Button'
import type { Campaign } from '@/types'
import { getCampaigns, getCategories } from '@/services/campaignService'

function CampaignSection({ title, campaigns, isLoading, viewAll }: {
  title: string
  campaigns: Campaign[]
  isLoading: boolean
  viewAll: string
}) {
  return (
    <section className="py-12">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold">{title}</h2>
        <Link to={viewAll} className="flex items-center gap-1 text-primary hover:underline text-sm font-medium">
          View All <ArrowRightIcon className="w-4 h-4" />
        </Link>
      </div>
      <CampaignGrid campaigns={campaigns} isLoading={isLoading} />
    </section>
  )
}

export default function HomePage() {
  const { t } = useTranslation()

  const { data: categories } = useQuery({ queryKey: ['categories'], queryFn: getCategories })

  const { data: featured, isLoading: featuredLoading } = useQuery({
    queryKey: ['campaigns', 'featured'],
    queryFn: () => getCampaigns({ featured: true, page_size: 6 }),
  })

  const { data: trending, isLoading: trendingLoading } = useQuery({
    queryKey: ['campaigns', 'trending'],
    queryFn: () => getCampaigns({ ordering: '-donor_count', page_size: 6 }),
  })

  const { data: newest, isLoading: newestLoading } = useQuery({
    queryKey: ['campaigns', 'newest'],
    queryFn: () => getCampaigns({ ordering: '-created_at', page_size: 6 }),
  })

  const { data: verified, isLoading: verifiedLoading } = useQuery({
    queryKey: ['campaigns', 'verified'],
    queryFn: () => getCampaigns({ verified: true, page_size: 6 }),
  })

  const { data: emergency, isLoading: emergencyLoading } = useQuery({
    queryKey: ['campaigns', 'emergency'],
    queryFn: () => getCampaigns({ emergency: true, page_size: 6 }),
  })

  return (
    <>
      <SEOHead />
      <section className="hero-gradient py-20 lg:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6">
            <span className="gradient-text">{t('hero.title')}</span>
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto mb-8">
            {t('hero.subtitle')}
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="mb-8">
            <SearchBar large />
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="flex flex-wrap justify-center gap-4">
            <Link to="/search"><Button size="lg">{t('hero.cta')}</Button></Link>
            <Link to="/campaigns/create"><Button size="lg" variant="outline">{t('hero.create')}</Button></Link>
          </motion.div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-16 max-w-3xl mx-auto">
            {[
              { label: 'Campaigns', value: '150+' },
              { label: 'Raised', value: '$2M+' },
              { label: 'Donors', value: '10K+' },
              { label: 'Cities', value: '12' },
            ].map(stat => (
              <div key={stat.label} className="glass-card p-4">
                <div className="text-2xl font-bold text-primary">{stat.value}</div>
                <div className="text-sm text-gray-500">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <section className="py-12">
          <h2 className="text-2xl font-bold mb-6">{t('sections.categories')}</h2>
          {categories && <CategoryFilter categories={categories} />}
        </section>
        <CampaignSection title={t('sections.featured')} campaigns={featured?.results ?? []} isLoading={featuredLoading} viewAll="/search?featured=true" />
        <CampaignSection title={t('sections.trending')} campaigns={trending?.results ?? []} isLoading={trendingLoading} viewAll="/search?ordering=-donor_count" />
        <CampaignSection title={t('sections.newest')} campaigns={newest?.results ?? []} isLoading={newestLoading} viewAll="/search?ordering=-created_at" />
        <CampaignSection title={t('sections.verified')} campaigns={verified?.results ?? []} isLoading={verifiedLoading} viewAll="/search?verified=true" />
        <CampaignSection title={t('sections.emergency')} campaigns={emergency?.results ?? []} isLoading={emergencyLoading} viewAll="/search?emergency=true" />
      </div>
    </>
  )
}
