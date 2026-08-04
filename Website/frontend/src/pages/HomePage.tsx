import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowRightIcon } from '@heroicons/react/24/outline'
import SEOHead from '@/components/layout/SEOHead'
import HeroSection from '@/components/home/HeroSection'
import CampaignGrid from '@/components/campaigns/CampaignGrid'
import CategoryFilter from '@/components/campaigns/CategoryFilter'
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
      <HeroSection />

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
