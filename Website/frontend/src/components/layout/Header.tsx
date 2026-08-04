import { Link, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Bars3Icon, XMarkIcon, SunIcon, MoonIcon, BellIcon,
  ArrowRightOnRectangleIcon,
  UserPlusIcon, Squares2X2Icon, PlusIcon,
  ShieldCheckIcon, HomeIcon, InformationCircleIcon, MegaphoneIcon,
  EnvelopeIcon, ChevronDownIcon,
} from '@heroicons/react/24/outline'
import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { useTheme } from '@/contexts/ThemeContext'
import { getUnreadCount } from '@/services/notificationService'
import { cn } from '@/lib/utils'
import Logo from '@/components/ui/Logo'

function NavLink({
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
        'group relative flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200',
        active
          ? 'text-primary bg-primary/10'
          : 'text-gray-600 dark:text-gray-300 hover:text-primary hover:bg-gray-100/80 dark:hover:bg-gray-800/80',
      )}
    >
      <Icon className={cn('w-[18px] h-[18px]', active && 'text-primary')} />
      <span>{label}</span>
      {active && (
        <motion.span
          layoutId="nav-indicator"
          className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-primary"
        />
      )}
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
        'p-2 rounded-xl text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-primary transition-colors',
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
  const location = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const [unread, setUnread] = useState(0)

  useEffect(() => {
    if (isAuthenticated) getUnreadCount().then(setUnread).catch(() => {})
  }, [isAuthenticated])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    setMobileOpen(false)
    setUserMenuOpen(false)
  }, [location.pathname])

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [mobileOpen])

  const navItems = [
    { to: '/', label: t('nav.home'), icon: HomeIcon, match: (p: string) => p === '/' },
    { to: '/about', label: t('nav.about'), icon: InformationCircleIcon, match: (p: string) => p === '/about' },
    { to: '/search', label: t('nav.campaigns'), icon: MegaphoneIcon, match: (p: string) => p.startsWith('/search') || (p.startsWith('/campaigns/') && !p.includes('/create')) },
    { to: '/contact', label: t('nav.contact'), icon: EnvelopeIcon, match: (p: string) => p === '/contact' },
  ]

  const initials = user?.full_name
    ? user.full_name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
    : user?.first_name?.[0]?.toUpperCase() ?? 'U'

  return (
    <>
      <header
        className={cn(
          'sticky top-0 z-50 transition-all duration-300',
          scrolled
            ? 'bg-white/90 dark:bg-gray-950/90 backdrop-blur-xl shadow-sm border-b border-gray-200/60 dark:border-gray-800/60'
            : 'bg-white/70 dark:bg-gray-950/70 backdrop-blur-md border-b border-transparent',
        )}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-[68px] gap-6">
            <Logo size="md" showTagline hideTextOnMobile className="shrink-0" />

            {/* Desktop nav — centered */}
            <nav className="hidden lg:flex items-center gap-0.5 absolute left-1/2 -translate-x-1/2">
              {navItems.map(item => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  label={item.label}
                  icon={item.icon}
                  active={item.match(location.pathname)}
                />
              ))}
            </nav>

            {/* Right actions */}
            <div className="flex items-center gap-1 ml-auto">
              <div className="hidden md:flex items-center gap-0.5 mr-1">
                <IconBtn onClick={toggleTheme} label="Theme">
                  {theme === 'dark' ? <SunIcon className="w-[18px] h-[18px]" /> : <MoonIcon className="w-[18px] h-[18px]" />}
                </IconBtn>
                {isAuthenticated && (
                  <Link
                    to="/dashboard/notifications"
                    aria-label="Notifications"
                    className="relative p-2 rounded-xl text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-primary transition-colors"
                  >
                    <BellIcon className="w-[18px] h-[18px]" />
                    {unread > 0 && (
                      <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full ring-2 ring-white dark:ring-gray-950" />
                    )}
                  </Link>
                )}
              </div>

              <div className="hidden md:block w-px h-6 bg-gray-200 dark:bg-gray-700 mx-1" />

              {isAuthenticated ? (
                <div className="hidden md:flex items-center gap-2">
                  <Link
                    to="/campaigns/create"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary-dark shadow-md shadow-primary/20 transition-all hover:shadow-lg hover:shadow-primary/30"
                  >
                    <PlusIcon className="w-4 h-4" />
                    {t('nav.createCampaign')}
                  </Link>

                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setUserMenuOpen(v => !v)}
                      className="flex items-center gap-2 pl-1.5 pr-3 py-1.5 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                    >
                      <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center text-xs font-bold">
                        {initials}
                      </div>
                      <span className="text-sm font-medium text-gray-700 dark:text-gray-200 max-w-[100px] truncate hidden xl:block">
                        {user?.full_name || user?.first_name}
                      </span>
                      <ChevronDownIcon className={cn('w-4 h-4 text-gray-400 transition-transform', userMenuOpen && 'rotate-180')} />
                    </button>

                    <AnimatePresence>
                      {userMenuOpen && (
                        <>
                          <div className="fixed inset-0 z-40" onClick={() => setUserMenuOpen(false)} />
                          <motion.div
                            initial={{ opacity: 0, y: 8, scale: 0.96 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 8, scale: 0.96 }}
                            transition={{ duration: 0.15 }}
                            className="absolute right-0 top-full mt-2 w-52 py-1.5 bg-white dark:bg-gray-900 rounded-xl shadow-xl border border-gray-200/80 dark:border-gray-700/80 z-50 overflow-hidden"
                          >
                            <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-800">
                              <p className="text-sm font-semibold truncate">{user?.full_name}</p>
                              <p className="text-xs text-gray-500 truncate">{user?.email}</p>
                            </div>
                            {[
                              { to: '/dashboard', label: t('nav.dashboard'), icon: Squares2X2Icon },
                              ...(user?.role === 'admin' ? [{ to: '/admin', label: t('nav.admin'), icon: ShieldCheckIcon }] : []),
                            ].map(item => (
                              <Link
                                key={item.to}
                                to={item.to}
                                className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                              >
                                <item.icon className="w-4 h-4 text-gray-400" />
                                {item.label}
                              </Link>
                            ))}
                            <div className="border-t border-gray-100 dark:border-gray-800 mt-1 pt-1">
                              <button
                                type="button"
                                onClick={logout}
                                className="flex w-full items-center gap-2.5 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
                              >
                                <ArrowRightOnRectangleIcon className="w-4 h-4" />
                                {t('nav.logout')}
                              </button>
                            </div>
                          </motion.div>
                        </>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              ) : (
                <div className="hidden md:flex items-center gap-2">
                  <Link
                    to="/login"
                    className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 hover:text-primary transition-colors"
                  >
                    {t('nav.login')}
                  </Link>
                  <Link
                    to="/register"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary-dark shadow-md shadow-primary/20 transition-all"
                  >
                    <UserPlusIcon className="w-4 h-4" />
                    {t('nav.register')}
                  </Link>
                </div>
              )}

              {/* Mobile toggle */}
              <button
                type="button"
                onClick={() => setMobileOpen(v => !v)}
                className="lg:hidden p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors ml-1"
                aria-label="Menu"
              >
                {mobileOpen ? <XMarkIcon className="w-6 h-6" /> : <Bars3Icon className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile menu overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm lg:hidden"
              onClick={() => setMobileOpen(false)}
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 320 }}
              className="fixed top-0 right-0 bottom-0 z-50 w-[min(320px,85vw)] bg-white dark:bg-gray-950 shadow-2xl lg:hidden flex flex-col"
            >
              <div className="flex items-center justify-between p-5 border-b border-gray-100 dark:border-gray-800">
                <Logo size="sm" showTagline={false} onClick={() => setMobileOpen(false)} />
                <button type="button" onClick={() => setMobileOpen(false)} className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800">
                  <XMarkIcon className="w-5 h-5" />
                </button>
              </div>

              <nav className="flex-1 overflow-y-auto p-4 space-y-1">
                {navItems.map(item => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    label={item.label}
                    icon={item.icon}
                    active={item.match(location.pathname)}
                    onClick={() => setMobileOpen(false)}
                  />
                ))}
              </nav>

              <div className="p-4 border-t border-gray-100 dark:border-gray-800 space-y-3">
                <div className="flex items-center gap-2">
                  <IconBtn onClick={toggleTheme} label="Theme">
                    {theme === 'dark' ? <SunIcon className="w-5 h-5" /> : <MoonIcon className="w-5 h-5" />}
                  </IconBtn>
                </div>
                {isAuthenticated ? (
                  <>
                    <Link
                      to="/campaigns/create"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-primary text-white font-semibold"
                    >
                      <PlusIcon className="w-5 h-5" /> {t('nav.createCampaign')}
                    </Link>
                    <Link to="/dashboard" onClick={() => setMobileOpen(false)} className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800">
                      <Squares2X2Icon className="w-5 h-5 text-gray-400" /> {t('nav.dashboard')}
                    </Link>
                    <button type="button" onClick={() => { logout(); setMobileOpen(false) }} className="flex w-full items-center gap-3 px-4 py-3 rounded-xl text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30">
                      <ArrowRightOnRectangleIcon className="w-5 h-5" /> {t('nav.logout')}
                    </button>
                  </>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    <Link to="/login" onClick={() => setMobileOpen(false)} className="py-3 text-center rounded-xl border border-gray-200 dark:border-gray-700 font-medium">
                      {t('nav.login')}
                    </Link>
                    <Link to="/register" onClick={() => setMobileOpen(false)} className="py-3 text-center rounded-xl bg-primary text-white font-semibold">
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
