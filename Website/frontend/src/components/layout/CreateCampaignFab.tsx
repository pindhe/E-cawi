import { PlusIcon } from '@heroicons/react/24/outline'
import { useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/utils'
import { useOpenCreateCampaignFromHere } from '@/hooks/useOpenCreateCampaignFromHere'
import { useAuth } from '@/contexts/AuthContext'

export default function CreateCampaignFab() {
  const { t } = useTranslation()
  const location = useLocation()
  const { isAuthenticated, isLoading } = useAuth()
  const openCreateModal = useOpenCreateCampaignFromHere()

  // Hide only on donate checkout — show on every other page (including campaign detail).
  const hideOnPage = /\/donate$/.test(location.pathname)

  if (isLoading || !isAuthenticated || hideOnPage) return null

  return (
    <button
      type="button"
      onClick={openCreateModal}
      aria-label={t('nav.createCampaign')}
      title={t('nav.createCampaign')}
      className={cn(
        'fixed z-40 flex items-center justify-center rounded-full',
        'bottom-[max(1rem,env(safe-area-inset-bottom))] right-[max(1rem,env(safe-area-inset-right))]',
        'h-12 w-12 sm:bottom-6 sm:right-6 sm:h-14 sm:w-14',
        'bg-primary text-white shadow-xl shadow-primary/40',
        'transition-all hover:scale-105 hover:bg-primary-dark active:scale-95',
        'focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2',
      )}
    >
      <PlusIcon className="h-7 w-7" strokeWidth={2.5} />
    </button>
  )
}
