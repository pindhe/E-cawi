import { useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import SEOHead from '@/components/layout/SEOHead'
import CampaignGrid from '@/components/campaigns/CampaignGrid'
import SearchBar from '@/components/campaigns/SearchBar'
import CategoryFilter from '@/components/campaigns/CategoryFilter'
import Select from '@/components/ui/Select'
import { getCampaigns, getCategories } from '@/services/campaignService'
import type { CampaignFilters } from '@/types'

export default function SearchPage() {
  const { t } = useTranslation()
  const [params, setParams] = useSearchParams()
  const q = params.get('q') || ''
  const category = params.get('category') || ''
  const ordering = params.get('ordering') || ''

  const filters: CampaignFilters = {}
  if (q) filters.search = q
  if (category) filters.category = category
  if (ordering) filters.ordering = ordering
  if (params.get('emergency') === 'true') filters.emergency = true
  if (params.get('featured') === 'true') filters.featured = true
  if (params.get('verified') === 'true') filters.verified = true

  const { data: campaigns, isLoading } = useQuery({
    queryKey: ['search', filters],
    queryFn: () => getCampaigns(filters),
  })

  const { data: categories } = useQuery({ queryKey: ['categories'], queryFn: getCategories })

  return (
    <>
      <SEOHead title="Search Campaigns" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-bold mb-6">{t('nav.campaigns')}</h1>
        <SearchBar defaultValue={q} />
        <div className="flex flex-wrap gap-4 mt-6 mb-8">
          <Select
            options={[
              { value: '', label: 'Sort by' },
              { value: '-created_at', label: 'Newest' },
              { value: '-donor_count', label: 'Trending' },
              { value: '-raised_amount', label: 'Most Raised' },
            ]}
            value={ordering}
            onChange={e => {
              const p = new URLSearchParams(params)
              if (e.target.value) p.set('ordering', e.target.value)
              else p.delete('ordering')
              setParams(p)
            }}
          />
        </div>
        {categories && <div className="mb-8"><CategoryFilter categories={categories} selected={category} /></div>}
        <CampaignGrid campaigns={campaigns?.results ?? []} isLoading={isLoading} />
      </div>
    </>
  )
}
