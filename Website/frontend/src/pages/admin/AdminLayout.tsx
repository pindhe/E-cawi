import { Link, Navigate, Outlet, useLocation } from 'react-router-dom'
import { useState } from 'react'
import {
  ChartBarIcon,
  UsersIcon,
  MegaphoneIcon,
  ArrowLeftOnRectangleIcon,
  Bars3Icon,
  XMarkIcon,
  HomeIcon,
  ShieldCheckIcon,
  SunIcon,
  MoonIcon,
  PlusIcon,
} from '@heroicons/react/24/outline'
import Logo from '@/components/ui/Logo'
import Button from '@/components/ui/Button'
import { useAuth } from '@/contexts/AuthContext'
import { useTheme } from '@/contexts/ThemeContext'
import { isAdminUser } from '@/lib/authUtils'
import { cn } from '@/lib/utils'
import { useQuery } from '@tanstack/react-query'
import { getDashboardStats } from '@/services/adminService'

const links = [
  { to: '/admin', icon: ChartBarIcon, label: 'Dashboard', exact: true },
  { to: '/admin/campaigns', icon: MegaphoneIcon, label: 'Campaigns' },
  { to: '/admin/users', icon: UsersIcon, label: 'Users' },
]

const pageTitles: Record<string, string> = {
  '/admin': 'Dashboard',
  '/admin/campaigns': 'Campaign Management',
  '/admin/campaigns/create': 'Create Campaign',
  '/admin/users': 'User Management',
}

export default function AdminLayout() {
  const { user, isAuthenticated, isLoading, logout } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const location = useLocation()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const { data: stats } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: getDashboardStats,
    staleTime: 60000,
  })

  const pendingCount = stats?.pending_campaigns ?? 0

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950">
        <span className="h-8 w-8 animate-spin rounded-full border-2 border-white/20 border-t-primary" />
      </div>
    )
  }
  if (!isAuthenticated) return <Navigate to="/login" replace />
  if (!isAdminUser(user)) return <Navigate to="/" replace />

  const pageTitle = pageTitles[location.pathname] ?? 'Admin'
  const showCreateCampaign = location.pathname.startsWith('/admin/campaigns')
  const initials = user?.full_name
    ? user.full_name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
    : 'AD'

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="border-b border-white/10 px-5 py-5">
        <Logo size="sm" variant="on-dark" tone="light" showTagline={false} linkTo={false} />
        <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-primary/20 px-2.5 py-1 text-xs font-semibold text-primary">
          <ShieldCheckIcon className="h-3.5 w-3.5" />
          Admin Console
        </div>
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
                  : 'text-slate-300 hover:bg-white/10 hover:text-white',
              )}
            >
              <link.icon className="h-5 w-5 shrink-0" />
              <span className="flex-1">{link.label}</span>
              {link.to === '/admin/campaigns' && pendingCount > 0 && (
                <span className={cn(
                  'flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-xs font-bold',
                  active ? 'bg-white text-primary' : 'bg-orange-500 text-white',
                )}>
                  {pendingCount}
                </span>
              )}
            </Link>
          )
        })}
      </nav>

      <div className="space-y-1 border-t border-white/10 p-3">
        <Link
          to="/"
          onClick={() => setSidebarOpen(false)}
          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
        >
          <HomeIcon className="h-5 w-5" />
          View Site
        </Link>
        <button
          type="button"
          onClick={logout}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-red-300 transition-colors hover:bg-red-500/10"
        >
          <ArrowLeftOnRectangleIcon className="h-5 w-5" />
          Sign Out
        </button>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-gray-950">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <button
          type="button"
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close menu"
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 w-64 bg-slate-900 transition-transform duration-200 lg:translate-x-0',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        {sidebar}
      </aside>

      {/* Main */}
      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-gray-200 bg-white/90 px-4 backdrop-blur-md dark:border-gray-800 dark:bg-gray-900/90 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 text-gray-600 hover:bg-gray-100 lg:hidden dark:text-gray-300 dark:hover:bg-gray-800"
              aria-label="Open menu"
            >
              {sidebarOpen ? <XMarkIcon className="h-6 w-6" /> : <Bars3Icon className="h-6 w-6" />}
            </button>
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-gray-400">ilacaawi Admin</p>
              <h1 className="text-lg font-bold text-gray-900 dark:text-white">{pageTitle}</h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {showCreateCampaign && location.pathname !== '/admin/campaigns/create' && (
              <Link to="/admin/campaigns/create">
                <Button size="sm">
                  <PlusIcon className="h-4 w-4 mr-1.5" />
                  Create Campaign
                </Button>
              </Link>
            )}
            <button
              type="button"
              onClick={toggleTheme}
              className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800"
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

        <main className="p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
