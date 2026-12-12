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
  ClockIcon,
  PresentationChartLineIcon,
} from '@heroicons/react/24/outline'
import Logo from '@/components/ui/Logo'
import Button from '@/components/ui/Button'
import ExportReportButtons from '@/components/admin/ExportReportButtons'
import { useAuth } from '@/contexts/AuthContext'
import { useTheme } from '@/contexts/ThemeContext'
import { isAdminUser } from '@/lib/authUtils'
import { cn } from '@/lib/utils'
import { useQuery } from '@tanstack/react-query'
import { getDashboardStats } from '@/services/adminService'

const mainLinks = [
  { to: '/admin', icon: ChartBarIcon, label: 'Dashboard', exact: true },
  { to: '/admin/campaigns', icon: MegaphoneIcon, label: 'Campaigns' },
  { to: '/admin/campaigns/create', icon: PlusIcon, label: 'Create Campaign' },
  { to: '/admin/users', icon: UsersIcon, label: 'Users' },
]

const pageTitles: Record<string, string> = {
  '/admin': 'Dashboard',
  '/admin/campaigns': 'Campaign Management',
  '/admin/campaigns/create': 'Create Campaign',
  '/admin/users': 'User Management',
  '/admin/reports': 'Analytics & Reports',
}

function SidebarLink({
  to,
  icon: Icon,
  label,
  active,
  badge,
  onNavigate,
}: {
  to: string
  icon: typeof ChartBarIcon
  label: string
  active: boolean
  badge?: number
  onNavigate: () => void
}) {
  return (
    <Link
      to={to}
      onClick={onNavigate}
      className={cn(
        'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all',
        active
          ? 'bg-primary text-white shadow-lg shadow-primary/25'
          : 'text-slate-300 hover:bg-white/10 hover:text-white',
      )}
    >
      <Icon className="h-5 w-5 shrink-0" />
      <span className="flex-1">{label}</span>
      {badge != null && badge > 0 && (
        <span className={cn(
          'flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-xs font-bold',
          active ? 'bg-white text-primary' : 'bg-orange-500 text-white',
        )}>
          {badge}
        </span>
      )}
    </Link>
  )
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
  const isPendingView = location.pathname === '/admin/campaigns' && new URLSearchParams(location.search).get('status') === 'pending'
  const initials = user?.full_name
    ? user.full_name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
    : 'AD'

  const closeSidebar = () => setSidebarOpen(false)

  const isLinkActive = (to: string, exact?: boolean) => {
    if (to.includes('?')) {
      const [path, query] = to.split('?')
      return location.pathname === path && location.search.includes(query)
    }
    if (to === '/admin/campaigns') {
      return location.pathname === '/admin/campaigns'
    }
    if (exact) return location.pathname === to
    return location.pathname === to || location.pathname.startsWith(`${to}/`)
  }

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="border-b border-white/10 px-5 py-5">
        <Logo size="sm" variant="on-dark" tone="light" showTagline={false} linkTo={false} />
        <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-primary/20 px-2.5 py-1 text-xs font-semibold text-primary">
          <ShieldCheckIcon className="h-3.5 w-3.5" />
          Admin Console
        </div>
      </div>

      <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-4">
        <div className="space-y-1">
          <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500">Management</p>
          {mainLinks.map(link => (
            <SidebarLink
              key={link.to}
              to={link.to}
              icon={link.icon}
              label={link.label}
              active={isLinkActive(link.to, link.exact)}
              badge={link.to === '/admin/campaigns' ? pendingCount : undefined}
              onNavigate={closeSidebar}
            />
          ))}
          {pendingCount > 0 && (
            <SidebarLink
              to="/admin/campaigns?status=pending"
              icon={ClockIcon}
              label="Pending Review"
              active={isPendingView}
              badge={pendingCount}
              onNavigate={closeSidebar}
            />
          )}
        </div>

        <div className="space-y-2">
          <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500">Reports</p>
          <SidebarLink
            to="/admin/reports"
            icon={PresentationChartLineIcon}
            label="Analytics"
            active={isLinkActive('/admin/reports')}
            onNavigate={closeSidebar}
          />
          <div className="flex items-center justify-between px-3 py-1">
            <span className="text-xs text-slate-500">Export</span>
            <ExportReportButtons size="sm" layout="row" />
          </div>
        </div>
      </nav>

      <div className="space-y-1 border-t border-white/10 p-3">
        <Link
          to="/"
          onClick={closeSidebar}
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
              <p className="text-[11px] font-medium uppercase tracking-wider text-gray-400">E-cawi Admin</p>
              <h1 className="truncate text-base font-bold text-gray-900 dark:text-white sm:text-lg">{pageTitle}</h1>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {showCreateCampaign && location.pathname !== '/admin/campaigns/create' && (
              <Link to="/admin/campaigns/create">
                <Button size="sm" className="min-h-10 whitespace-nowrap">
                  <PlusIcon className="h-4 w-4 sm:mr-1.5" />
                  <span className="hidden sm:inline">Create Campaign</span>
                  <span className="sm:hidden">New</span>
                </Button>
              </Link>
            )}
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

        <main className="p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
