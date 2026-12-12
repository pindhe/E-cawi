import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import {
  MapPinIcon, HeartIcon, ShareIcon, CheckBadgeIcon,
  ExclamationTriangleIcon, UserGroupIcon, ClockIcon,
} from '@heroicons/react/24/outline'
import { HeartIcon as HeartSolid } from '@heroicons/react/24/solid'
import toast from 'react-hot-toast'
import type { Campaign } from '@/types'
import { formatCurrency, getCampaignHeroImage, copyCampaignLink } from '@/lib/utils'
import { toggleFavorite } from '@/services/campaignService'
import { useAuth } from '@/contexts/AuthContext'
import ProgressBar from '@/components/ui/ProgressBar'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'

interface CampaignCardProps {
  campaign: Campaign
  index?: number
  onFavoriteChange?: () => void
}

export default function CampaignCard({ campaign, index = 0, onFavoriteChange }: CampaignCardProps) {
  const { t } = useTranslation()
  const { isAuthenticated } = useAuth()

  const handleFavorite = async (e: React.MouseEvent) => {
    e.preventDefault()
    if (!isAuthenticated) {
      toast.error('Please login to save campaigns')
      return
    }
    try {
      await toggleFavorite(campaign.slug)
      onFavoriteChange?.()
      toast.success(campaign.is_favorited ? 'Removed from favorites' : 'Saved to favorites')
    } catch {
      toast.error('Failed to update favorite')
    }
  }

  const handleShare = async (e: React.MouseEvent) => {
    e.preventDefault()
    try {
      await copyCampaignLink(campaign.slug)
      toast.success('Link copied!')
    } catch {
      toast.error('Failed to copy link')
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
    >
      <Link to={`/campaigns/${campaign.slug}`} className="block group">
        <div className="glass-card overflow-hidden hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
          <div className="relative h-48 overflow-hidden">
            <img
              src={getCampaignHeroImage(campaign)}
              alt={campaign.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              loading="lazy"
            />
            <div className="absolute top-3 left-3 flex gap-2">
              {campaign.is_emergency && (
                <Badge variant="danger"><ExclamationTriangleIcon className="w-3 h-3" /> {t('campaign.emergency')}</Badge>
              )}
            </div>
            {campaign.is_verified && (
              <div className="absolute top-3 right-3">
                <Badge variant="success"><CheckBadgeIcon className="w-3 h-3" /> {t('campaign.verified')}</Badge>
              </div>
            )}
          </div>

          <div className="p-4 space-y-3">
            <h3 className="text-base font-semibold line-clamp-2 group-hover:text-primary transition-colors sm:text-lg">
              {campaign.title}
            </h3>

            <div className="flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400">
              <MapPinIcon className="w-4 h-4" />
              {campaign.city || campaign.location}
            </div>

            <ProgressBar value={campaign.progress_percentage} />

            <div className="flex flex-col gap-2 text-sm tabular-nums sm:flex-row sm:justify-between sm:gap-4">
              <div>
                <span className="font-bold text-primary">{formatCurrency(campaign.raised_amount)}</span>
                <span className="text-gray-500 dark:text-gray-400"> {t('campaign.raised')}</span>
              </div>
              <div className="text-gray-500 dark:text-gray-400">
                {t('campaign.goal')}: {formatCurrency(campaign.goal_amount)}
              </div>
            </div>

            <div className="flex items-center justify-between text-sm text-gray-500">
              <span className="flex items-center gap-1">
                <UserGroupIcon className="w-4 h-4" />
                {campaign.donor_count} {t('campaign.donors')}
              </span>
              <span className="flex items-center gap-1">
                <ClockIcon className="w-4 h-4" />
                {campaign.days_left} {t('campaign.daysLeft')}
              </span>
            </div>

            <div className="flex gap-2 pt-2">
              <Button size="sm" className="min-h-11 flex-1 sm:min-h-10">{t('campaign.donate')}</Button>
              <button onClick={handleShare} className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-gray-200 p-2 hover:bg-gray-100 dark:border-gray-700 dark:hover:bg-gray-800 sm:min-h-10 sm:min-w-10" aria-label="Share">
                <ShareIcon className="w-5 h-5" />
              </button>
              <button onClick={handleFavorite} className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-gray-200 p-2 hover:bg-gray-100 dark:border-gray-700 dark:hover:bg-gray-800 sm:min-h-10 sm:min-w-10" aria-label="Favorite">
                {campaign.is_favorited ? (
                  <HeartSolid className="w-5 h-5 text-red-500" />
                ) : (
                  <HeartIcon className="w-5 h-5" />
                )}
              </button>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  )
}
