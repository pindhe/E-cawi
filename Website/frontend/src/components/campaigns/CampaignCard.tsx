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
import { formatCurrency, getImageUrl, getCategoryColor, copyCampaignLink } from '@/lib/utils'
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
              src={getImageUrl(campaign.cover_image)}
              alt={campaign.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              loading="lazy"
            />
            <div className="absolute top-3 left-3 flex gap-2">
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${getCategoryColor(campaign.category.slug)}`}>
                {campaign.category.name}
              </span>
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
            <h3 className="font-semibold text-lg line-clamp-2 group-hover:text-primary transition-colors">
              {campaign.title}
            </h3>

            <div className="flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400">
              <MapPinIcon className="w-4 h-4" />
              {campaign.city || campaign.location}
            </div>

            <ProgressBar value={campaign.progress_percentage} />

            <div className="flex justify-between text-sm">
              <div>
                <span className="font-bold text-primary">{formatCurrency(campaign.raised_amount)}</span>
                <span className="text-gray-500"> {t('campaign.raised')}</span>
              </div>
              <div className="text-gray-500">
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
              <Button size="sm" className="flex-1">{t('campaign.donate')}</Button>
              <button onClick={handleShare} className="p-2 rounded-xl border border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800" aria-label="Share">
                <ShareIcon className="w-5 h-5" />
              </button>
              <button onClick={handleFavorite} className="p-2 rounded-xl border border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800" aria-label="Favorite">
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
