import { createContext, useContext } from 'react'

interface DashboardOutletContext {
  openCreateCampaign: () => void
}

export const DashboardOutletContext = createContext<DashboardOutletContext>({
  openCreateCampaign: () => {},
})

export function useDashboardOutlet() {
  return useContext(DashboardOutletContext)
}
