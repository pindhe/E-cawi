import { Link, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Bars3Icon,
  XMarkIcon,
  SunIcon,
  MoonIcon,
  BellIcon,
  ArrowRightOnRectangleIcon,
  PlusIcon,
  ShieldCheckIcon,
  HomeIcon,
  InformationCircleIcon,
  MegaphoneIcon,
  Cog6ToothIcon,
  ArrowRightIcon,
} from '@heroicons/react/24/outline'
import { useState, useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useAuth } from '@/contexts/AuthContext'
import { useTheme } from '@/contexts/ThemeContext'
import { useOpenCreateCampaignFromHere } from '@/hooks/useOpenCreateCampaignFromHere'
import { getUnreadCount } from '@/services/notificationService'
import { cn } from '@/lib/utils'
import Logo from '@/components/ui/Logo'
import UserAccountMenu from '@/components/auth/UserAccountMenu'
import { isAdminUser } from '@/lib/authUtils'

function DesktopNavLink({
  to,
  label,
  active,
}: {
  to: string
  label: string
  active: boolean
}) {
  return (
    <Link
      to={to}
      className={cn(
        'relative inline-flex items-center px-3.5 py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-200',
        active
          ? 'text-slate-950 dark:text-white font-semibold'
          : 'text-slate-600 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white',
      )}
    >
      <span>{label}</span>
      {active && (
        <motion.span
          layoutId="header-nav-underline"
          transition={{ type: 'spring', stiffness: 420, damping: 34 }}
          className="absolute inset-x-3.5 -bottom-[1px] h-[2px] rounded-full bg-primary"
        />
      )}
    </Link>
  )
}

function MobileNavLink({
  to,
  label,
  icon: Icon,
  active,
  onClick,
}: {
  to: string
  label: string
  icon: React.ComponentType<{ className?: string }>
  active: boolean
  onClick?: () => void
}) {
  return (
    <Link
      to={to}
      onClick={onClick}
      className={cn(
        'flex min-h-11 items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors',
        active
          ? 'bg-slate-100 text-slate-950 font-semibold dark:bg-slate-800/90 dark:text-white'
          : 'text-slate-600 hover:bg-slate-50 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-slate-800/50 dark:hover:text-white',
      )}
    >
      <Icon className={cn('w-5 h-5 shrink-0', active ? 'text-primary' : 'text-slate-400')} />
      <span>{label}</span>
    </Link>
  )
}

function IconBtn({
  onClick,
  label,
  children,
  className,
}: {
  onClick?: () => void
  label: string
  children: React.ReactNode
  className?: string
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={cn(
        'inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-transparent text-slate-600 transition-colors hover:border-slate-200 hover:bg-slate-100 hover:text-slate-950 dark:text-slate-300 dark:hover:border-slate-800 dark:hover:bg-slate-800 dark:hover:text-white',
        className,
      )}
    >
      {children}
    </button>
  )
}

export default function Header() {
  const { t } = useTranslation()
  const { user, isAuthenticated, logout } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const openCreateModal = useOpenCreateCampaignFromHere()
  const location = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  const { data: unread = 0 } = useQuery({
    queryKey: ['notifications-unread'],
    queryFn: getUnreadCount,
    enabled: isAuthenticated,
    staleTime: 30000,
  })

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    setMobileOpen(false)
  }, [location.pathname])

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [mobileOpen])

  const navItems = [
    { to: '/', label: t('nav.home'), icon: HomeIcon, match: (p: string) => p === '/' },
    {
      to: '/search',
      label: t('nav.campaigns'),
      icon: MegaphoneIcon,
      match: (p: string) => p.startsWith('/search') || (p.startsWith('/campaigns/') && !p.includes('/create')),
    },
    { to: '/about', label: t('nav.about'), icon: InformationCircleIcon, match: (p: string) => p === '/about' },
  ]

  const admin = isAdminUser(user)

  return (
    <>
      <header
        className={cn(
          'sticky top-0 z-50 border-b transition-all duration-200',
          scrolled
            ? 'bg-white/95 dark:bg-[#0b1120]/95 backdrop-blur-xl border-slate-200/90 dark:border-slate-800/90 shadow-[0_1px_12px_rgba(15,23,42,0.05)] dark:shadow-[0_1px_12px_rgba(0,0,0,0.35)]'
            : 'bg-white/90 dark:bg-[#0b1120]/90 backdrop-blur-md border-slate-200/60 dark:border-slate-800/60',
        )}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 safe-x">
          <div className="flex h-14 items-center justify-between gap-3 lg:h-[70px] lg:gap-4">
            {/* Left zone: Clean Brand Mark */}
            <Logo size="md" showTagline={false} className="shrink-0" />

            {/* Center zone: Clean flow-aligned Desktop Navigation */}
            <nav aria-label="Primary" className="hidden lg:flex items-center gap-1">
              {navItems.map(item => (
                <DesktopNavLink
                  key={item.to}
                  to={item.to}
                  label={item.label}
                  active={item.match(location.pathname)}
                />
              ))}
            </nav>

            {/* Right zone: Theme, Notifications & Auth / Campaign CTA */}
            <div className="flex items-center gap-2 shrink-0">
              <div className="hidden md:flex items-center gap-1">
                <IconBtn
                  onClick={toggleTheme}
                  label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                >
                  {theme === 'dark' ? (
                    <SunIcon className="h-[18px] w-[18px]" />
                  ) : (
                    <MoonIcon className="h-[18px] w-[18px]" />
                  )}
                </IconBtn>

                {isAuthenticated && (
                  <Link
                    to="/notifications"
                    aria-label="Notifications"
                    className="relative inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-transparent text-slate-600 transition-colors hover:border-slate-200 hover:bg-slate-100 hover:text-slate-950 dark:text-slate-300 dark:hover:border-slate-800 dark:hover:bg-slate-800 dark:hover:text-white"
                  >
                    <BellIcon className="h-[18px] w-[18px]" />
                    {unread > 0 && (
                      <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-primary ring-2 ring-white dark:ring-[#0b1120]" />
                    )}
                  </Link>
                )}
              </div>

              <div className="hidden md:block h-5 w-px bg-slate-200 dark:bg-slate-800 mx-1" />

              {isAuthenticated ? (
                <div className="hidden md:flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={openCreateModal}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary px-3.5 text-sm font-semibold text-white whitespace-nowrap shrink-0 shadow-sm shadow-primary/20 transition-colors hover:bg-primary-dark"
                  >
                    <PlusIcon className="h-4 w-4 shrink-0" />
                    <span>{t('nav.createCampaign')}</span>
                  </button>
                  <UserAccountMenu />
                </div>
              ) : (
                <div className="hidden md:flex items-center gap-2">
                  <Link
                    to="/login"
                    className="inline-flex h-9 items-center px-3.5 text-sm font-medium text-slate-700 whitespace-nowrap shrink-0 rounded-lg transition-colors hover:bg-slate-100 hover:text-slate-950 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-white"
                  >
                    {t('nav.login')}
                  </Link>
                  <Link
                    to="/register"
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary px-4 text-sm font-semibold text-white whitespace-nowrap shrink-0 shadow-sm shadow-primary/20 transition-colors hover:bg-primary-dark"
                  >
                    <span>{t('nav.createCampaign')}</span>
                    <ArrowRightIcon className="h-3.5 w-3.5 shrink-0" />
                  </Link>
                </div>
              )}

              {/* Mobile controls */}
              <div className="flex items-center gap-1 lg:hidden">
                {isAuthenticated && (
                  <Link
                    to="/notifications"
                    aria-label="Notifications"
                    className="relative inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white md:hidden"
                  >
                    <BellIcon className="h-5 w-5" />
                    {unread > 0 && (
                      <span className="absolute top-2.5 right-2.5 h-2 w-2 rounded-full bg-primary ring-2 ring-white dark:ring-[#0b1120]" />
                    )}
                  </Link>
                )}
                <IconBtn
                  onClick={toggleTheme}
                  label={theme === 'dark' ? 'Light mode' : 'Dark mode'}
                  className="h-11 w-11 md:hidden"
                >
                  {theme === 'dark' ? <SunIcon className="h-5 w-5" /> : <MoonIcon className="h-5 w-5" />}
                </IconBtn>
                <button
                  type="button"
                  onClick={() => setMobileOpen(v => !v)}
                  className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-slate-200/80 text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-800 dark:text-slate-200 dark:hover:bg-slate-800"
                  aria-label="Menu"
                >
                  {mobileOpen ? <XMarkIcon className="h-5 w-5" /> : <Bars3Icon className="h-5 w-5" />}
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-slate-950/45 backdrop-blur-sm lg:hidden"
              onClick={() => setMobileOpen(false)}
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 340 }}
              className="fixed top-0 right-0 bottom-0 z-50 flex w-[min(320px,100vw)] flex-col bg-white shadow-2xl dark:bg-[#0b1120] lg:hidden safe-top safe-bottom"
            >
              <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
                <Logo size="sm" showTagline={false} onClick={() => setMobileOpen(false)} />
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close menu"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
                >
                  <XMarkIcon className="h-5 w-5" />
                </button>
              </div>

              <nav className="flex-1 overflow-y-auto p-4 space-y-1">
                {navItems.map(item => (
                  <MobileNavLink
                    key={item.to}
                    to={item.to}
                    label={item.label}
                    icon={item.icon}
                    active={item.match(location.pathname)}
                    onClick={() => setMobileOpen(false)}
                  />
                ))}

                {isAuthenticated && (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false)
                      openCreateModal()
                    }}
                    className="mt-3 flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-dark"
                  >
                    <PlusIcon className="h-4 w-4" />
                    <span>{t('nav.createCampaign')}</span>
                  </button>
                )}
              </nav>

              <div className="border-t border-slate-200 p-4 space-y-2 dark:border-slate-800">
                {isAuthenticated && (
                  <Link
                    to="/notifications"
                    onClick={() => setMobileOpen(false)}
                    className="flex min-h-11 items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    <BellIcon className="h-5 w-5 text-slate-400" />
                    <span>{t('dashboard.notifications')}</span>
                    {unread > 0 && (
                      <span className="ml-auto rounded-full bg-primary px-2 py-0.5 text-xs font-bold text-white">
                        {unread}
                      </span>
                    )}
                  </Link>
                )}

                {isAuthenticated ? (
                  <>
                    {admin ? (
                      <Link
                        to="/admin"
                        onClick={() => setMobileOpen(false)}
                        className="flex min-h-11 items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                      >
                        <ShieldCheckIcon className="h-5 w-5 text-slate-400" />
                        <span>{t('nav.admin')}</span>
                      </Link>
                    ) : (
                      <>
                        <Link
                          to="/my-campaigns"
                          onClick={() => setMobileOpen(false)}
                          className="flex min-h-11 items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                        >
                          <MegaphoneIcon className="h-5 w-5 text-slate-400" />
                          <span>{t('dashboard.myCampaigns')}</span>
                        </Link>
                        <Link
                          to="/settings"
                          onClick={() => setMobileOpen(false)}
                          className="flex min-h-11 items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                        >
                          <Cog6ToothIcon className="h-5 w-5 text-slate-400" />
                          <span>{t('dashboard.settings')}</span>
                        </Link>
                      </>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        logout()
                        setMobileOpen(false)
                      }}
                      className="flex min-h-11 w-full items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"
                    >
                      <ArrowRightOnRectangleIcon className="h-5 w-5" />
                      <span>{t('nav.logout')}</span>
                    </button>
                  </>
                ) : (
                  <div className="grid grid-cols-2 gap-2.5">
                    <Link
                      to="/login"
                      onClick={() => setMobileOpen(false)}
                      className="flex min-h-11 items-center justify-center rounded-lg border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      {t('nav.login')}
                    </Link>
                    <Link
                      to="/register"
                      onClick={() => setMobileOpen(false)}
                      className="flex min-h-11 items-center justify-center rounded-lg bg-primary text-sm font-semibold text-white hover:bg-primary-dark"
                    >
                      {t('nav.register')}
                    </Link>
                  </div>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  )
}
