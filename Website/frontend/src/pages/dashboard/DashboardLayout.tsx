import { Link, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  UserCircleIcon,
  MegaphoneIcon,
  PlusIcon,
  HeartIcon,
  ClockIcon,
  BellIcon,
  Cog6ToothIcon,
  ArrowLeftOnRectangleIcon,
  Bars3Icon,
  XMarkIcon,
  HomeIcon,
  SunIcon,
  MoonIcon,
} from '@heroicons/react/24/outline'
import Logo from '@/components/ui/Logo'
import Modal from '@/components/ui/Modal'
import CreateCampaignForm from '@/components/campaigns/CreateCampaignForm'
import { useAuth } from '@/contexts/AuthContext'
import { useTheme } from '@/contexts/ThemeContext'
import { isAdminUser } from '@/lib/authUtils'
import { cn } from '@/lib/utils'
import { DashboardOutletContext } from '@/pages/dashboard/dashboardOutletContext'

const links = [
  { to: '/dashboard', icon: UserCircleIcon, label: 'profile', exact: true },
  { to: '/dashboard/campaigns', icon: MegaphoneIcon, label: 'myCampaigns' },
  { to: '/dashboard/donations', icon: ClockIcon, label: 'donations' },
  { to: '/dashboard/saved', icon: HeartIcon, label: 'saved' },
  { to: '/dashboard/notifications', icon: BellIcon, label: 'notifications' },
  { to: '/dashboard/settings', icon: Cog6ToothIcon, label: 'settings' },
]

const pageTitles: Record<string, string> = {
  '/dashboard': 'Profile',
  '/dashboard/campaigns': 'My Campaigns',
  '/dashboard/donations': 'Donation History',
  '/dashboard/saved': 'Saved Campaigns',
  '/dashboard/notifications': 'Notifications',
  '/dashboard/settings': 'Settings',
}

export default function DashboardLayout() {
  const { t } = useTranslation()
  const { user, isAuthenticated, isLoading, logout } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const location = useLocation()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [createOpen, setCreateOpen] = useState(false)

  const openCreateCampaign = () => setCreateOpen(true)

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-gray-950">
        <span className="h-8 w-8 animate-spin rounded-full border-2 border-primary/20 border-t-primary" />
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  if (isAdminUser(user)) {
    return <Navigate to="/admin" replace />
  }

  const pageTitle = pageTitles[location.pathname] ?? 'Dashboard'
  const initials = user?.full_name
    ? user.full_name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
    : 'U'

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="border-b border-gray-200 px-5 py-5 dark:border-gray-800">
        <Logo size="sm" showTagline={false} linkTo="/dashboard" />
        <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-gray-400">
          {t('nav.dashboard')}
        </p>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-4">
        {links.map(link => {
          const active = link.exact ? location.pathname === link.to : location.pathname.startsWith(link.to)
          return (
            <Link
              key={link.to}
              to={link.to}
              onClick={() => setSidebarOpen(false)}
              className={cn(
                'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all',
                active
                  ? 'bg-primary text-white shadow-lg shadow-primary/25'
                  : 'text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800',
              )}
            >
              <link.icon className="h-5 w-5 shrink-0" />
              {t(`dashboard.${link.label}`)}
            </Link>
          )
        })}
      </nav>

      <div className="px-3 pb-2">
        <button
          type="button"
          onClick={() => { openCreateCampaign(); setSidebarOpen(false) }}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-3 py-2.5 text-sm font-semibold text-white shadow-lg shadow-primary/25 transition hover:bg-primary-dark"
        >
          <PlusIcon className="h-5 w-5" />
          {t('dashboard.createCampaign')}
        </button>
      </div>

      <div className="space-y-1 border-t border-gray-200 p-3 dark:border-gray-800">
        <Link
          to="/"
          onClick={() => setSidebarOpen(false)}
          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
        >
          <HomeIcon className="h-5 w-5" />
          Browse Campaigns
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-red-600 transition-colors hover:bg-red-50 dark:hover:bg-red-950/30"
        >
          <ArrowLeftOnRectangleIcon className="h-5 w-5" />
          {t('nav.logout')}
        </button>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-gray-950">
      {sidebarOpen && (
        <button
          type="button"
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close menu"
        />
      )}

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 w-64 border-r border-gray-200 bg-white transition-transform duration-200 dark:border-gray-800 dark:bg-gray-900 lg:translate-x-0',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        {sidebar}
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-gray-200 bg-white/90 px-4 backdrop-blur-md dark:border-gray-800 dark:bg-gray-900/90 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-gray-600 hover:bg-gray-100 lg:hidden dark:text-gray-300 dark:hover:bg-gray-800"
              aria-label="Open menu"
            >
              {sidebarOpen ? <XMarkIcon className="h-6 w-6" /> : <Bars3Icon className="h-6 w-6" />}
            </button>
            <div className="min-w-0">
              <p className="text-[11px] font-medium uppercase tracking-wider text-gray-400">My Account</p>
              <h1 className="truncate text-base font-bold text-gray-900 dark:text-white sm:text-lg">{pageTitle}</h1>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <SunIcon className="h-5 w-5" /> : <MoonIcon className="h-5 w-5" />}
            </button>
            <div className="hidden items-center gap-2 rounded-xl border border-gray-200 px-3 py-1.5 dark:border-gray-700 sm:flex">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-xs font-bold text-primary">
                {initials}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-gray-900 dark:text-white">{user?.full_name}</p>
                <p className="truncate text-xs text-gray-500">{user?.email}</p>
              </div>
            </div>
          </div>
        </header>

        <main className="p-4 sm:p-6 lg:p-8 pb-24">
          <DashboardOutletContext.Provider value={{ openCreateCampaign }}>
            <Outlet />
          </DashboardOutletContext.Provider>
        </main>
      </div>

      {/* Floating + button */}
      <button
        type="button"
        onClick={openCreateCampaign}
        aria-label="Start new campaign"
        className="fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] right-4 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-white shadow-xl shadow-primary/40 transition hover:scale-105 hover:bg-primary-dark active:scale-95 sm:right-6"
      >
        <PlusIcon className="h-7 w-7" />
      </button>

      <Modal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        size="2xl"
        header={
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary text-white shadow-lg shadow-primary/30">
                <MegaphoneIcon className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">Start New Campaign</h3>
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  Complete the steps below — your campaign will be reviewed by admin
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="rounded-xl p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-800 dark:hover:text-gray-200"
              aria-label="Close"
            >
              <XMarkIcon className="h-5 w-5" />
            </button>
          </div>
        }
      >
        <CreateCampaignForm
          inModal
          onCancel={() => setCreateOpen(false)}
          onSuccess={() => {
            setCreateOpen(false)
            navigate('/dashboard/campaigns')
          }}
        />
      </Modal>
    </div>
  )
}
