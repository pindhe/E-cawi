import { Outlet, Navigate } from 'react-router-dom'
import { useEffect } from 'react'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import CreateCampaignFab from '@/components/layout/CreateCampaignFab'
import { CreateCampaignModalProvider, useCreateCampaignModal } from '@/contexts/CreateCampaignModalContext'
import { useAuth } from '@/contexts/AuthContext'

export default function Layout() {
  return (
    <CreateCampaignModalProvider>
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 pb-24 sm:pb-20 safe-bottom">
          <Outlet />
        </main>
        <Footer />
        <CreateCampaignFab />
      </div>
    </CreateCampaignModalProvider>
  )
}

export function OpenCreateCampaignModal() {
  const { isAuthenticated } = useAuth()
  const { openCreateModal } = useCreateCampaignModal()

  useEffect(() => {
    if (isAuthenticated) openCreateModal()
  }, [isAuthenticated, openCreateModal])

  return <Navigate to="/" replace />
}
