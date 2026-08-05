import { Navigate, Outlet, Link, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import {
  UserCircleIcon, MegaphoneIcon, PlusCircleIcon, HeartIcon,
  ClockIcon, BellIcon, Cog6ToothIcon,
} from '@heroicons/react/24/outline'
import { useAuth } from '@/contexts/AuthContext'
import { isAdminUser } from '@/lib/authUtils'
import GuestDashboardPage from '@/pages/dashboard/GuestDashboardPage'

const links = [
  { to: '/dashboard', icon: UserCircleIcon, label: 'profile', exact: true },
  { to: '/dashboard/campaigns', icon: MegaphoneIcon, label: 'myCampaigns' },
  { to: '/campaigns/create', icon: PlusCircleIcon, label: 'createCampaign' },
  { to: '/dashboard/donations', icon: ClockIcon, label: 'donations' },
  { to: '/dashboard/saved', icon: HeartIcon, label: 'saved' },
  { to: '/dashboard/notifications', icon: BellIcon, label: 'notifications' },
  { to: '/dashboard/settings', icon: Cog6ToothIcon, label: 'settings' },
]

export default function DashboardLayout() {
  const { t } = useTranslation()
  const { user, isAuthenticated, isLoading } = useAuth()
  const location = useLocation()

  if (isLoading) return null

  if (isAuthenticated && isAdminUser(user)) {
    return <Navigate to="/admin" replace />
  }

  if (!isAuthenticated) {
    return <GuestDashboardPage />
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="grid lg:grid-cols-4 gap-8">
        <aside className="lg:col-span-1">
          <nav className="glass-card p-4 space-y-1 sticky top-24">
            <p className="px-4 pb-2 text-xs font-semibold uppercase tracking-wide text-gray-400">
              {t('nav.dashboard')}
            </p>
            {links.map(link => {
              const active = link.exact ? location.pathname === link.to : location.pathname.startsWith(link.to)
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`flex items-center gap-3 px-4 py-2.5 rounded-xl transition-colors ${
                    active ? 'bg-primary text-white' : 'hover:bg-gray-100 dark:hover:bg-gray-800'
                  }`}
                >
                  <link.icon className="w-5 h-5" />
                  {t(`dashboard.${link.label}`)}
                </Link>
              )
            })}
          </nav>
        </aside>
        <div className="lg:col-span-3">
          <Outlet />
        </div>
      </div>
    </div>
  )
}
