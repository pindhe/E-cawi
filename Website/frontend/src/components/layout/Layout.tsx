import { Outlet } from 'react-router-dom'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import CreateCampaignFab from '@/components/layout/CreateCampaignFab'
import HelpCenterFab from '@/components/layout/HelpCenterFab'
import MobileBottomNav from '@/components/layout/MobileBottomNav'
import { CreateCampaignModalProvider } from '@/contexts/CreateCampaignModalContext'

export { default as OpenCreateCampaignModal } from '@/components/layout/OpenCreateCampaignModal'

export default function Layout() {
  return (
    <CreateCampaignModalProvider>
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 pb-24 md:pb-20 safe-bottom">
          <Outlet />
        </main>
        <Footer />
        <MobileBottomNav />
        <HelpCenterFab />
        <CreateCampaignFab />
      </div>
    </CreateCampaignModalProvider>
  )
}
