import { useEffect } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useCreateCampaignModal } from '@/contexts/CreateCampaignModalContext'
import { useAuth } from '@/contexts/AuthContext'
import { getCreateCampaignReturnPath } from '@/lib/createCampaignReturn'

/** Opens the create-campaign modal and returns the user to the page they came from. */
export default function OpenCreateCampaignModal() {
  const location = useLocation()
  const { isAuthenticated, isLoading } = useAuth()
  const { openCreateModal } = useCreateCampaignModal()

  const returnTo = getCreateCampaignReturnPath(
    (location.state as { returnTo?: string } | null)?.returnTo ?? '/',
  )

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      openCreateModal(returnTo)
    }
  }, [isAuthenticated, isLoading, openCreateModal, returnTo])

  if (isLoading) return null

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: { pathname: '/campaigns/create' } }} />
  }

  return <Navigate to={returnTo} replace />
}
