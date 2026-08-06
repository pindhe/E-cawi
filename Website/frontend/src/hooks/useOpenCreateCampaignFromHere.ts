import { useCallback } from 'react'
import { useLocation } from 'react-router-dom'
import { useCreateCampaignModal } from '@/contexts/CreateCampaignModalContext'
import { buildCurrentPath, saveCreateCampaignReturnPath } from '@/lib/createCampaignReturn'

/** Open create-campaign modal and remember the current page for Back / close. */
export function useOpenCreateCampaignFromHere() {
  const location = useLocation()
  const { openCreateModal } = useCreateCampaignModal()

  return useCallback(() => {
    const path = buildCurrentPath(location.pathname, location.search, location.hash)
    saveCreateCampaignReturnPath(path)
    openCreateModal(path)
  }, [location.pathname, location.search, location.hash, openCreateModal])
}
