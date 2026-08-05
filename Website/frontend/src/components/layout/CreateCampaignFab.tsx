import { PlusIcon } from '@heroicons/react/24/outline'
import { useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/utils'
import { useCreateCampaignModal } from '@/contexts/CreateCampaignModalContext'
import { useAuth } from '@/contexts/AuthContext'

export default function CreateCampaignFab() {
  const { t } = useTranslation()
  const location = useLocation()
  const { isAuthenticated, isLoading } = useAuth()
  const { openCreateModal } = useCreateCampaignModal()

  const hideOnPage = /^\/campaigns\/[^/]+(\/donate)?$/.test(location.pathname)

  if (isLoading || !isAuthenticated || hideOnPage) return null

  return (
    <button
      type="button"
      onClick={openCreateModal}
      aria-label={t('nav.createCampaign')}
      title={t('nav.createCampaign')}
      className={cn(
        'fixed bottom-6 right-6 z-40 flex h-14 w-14 items-center justify-center rounded-full',
        'bg-primary text-white shadow-xl shadow-primary/40',
        'transition-all hover:scale-105 hover:bg-primary-dark active:scale-95',
        'focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2',
      )}
    >
      <PlusIcon className="h-7 w-7" strokeWidth={2.5} />
    </button>
  )
}
