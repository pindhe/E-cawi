import { Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { motion } from 'framer-motion'
import {
  Bars3Icon, XMarkIcon, SunIcon, MoonIcon, BellIcon,
  MagnifyingGlassIcon, GlobeAltIcon,
} from '@heroicons/react/24/outline'
import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { useTheme } from '@/contexts/ThemeContext'
import Button from '@/components/ui/Button'
import { getUnreadCount } from '@/services/notificationService'

export default function Header() {
  const { t, i18n } = useTranslation()
  const { user, isAuthenticated, logout } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [unread, setUnread] = useState(0)

  useEffect(() => {
    if (isAuthenticated) {
      getUnreadCount().then(setUnread).catch(() => {})
    }
  }, [isAuthenticated])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) navigate(`/search?q=${encodeURIComponent(searchQuery)}`)
  }

  const toggleLang = () => {
    const newLang = i18n.language === 'en' ? 'so' : 'en'
    i18n.changeLanguage(newLang)
    document.documentElement.dir = newLang === 'so' ? 'rtl' : 'ltr'
  }

  return (
    <header className="sticky top-0 z-40 glass-card !rounded-none border-b border-gray-200/50 dark:border-gray-700/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center">
              <span className="text-white font-bold text-lg">C</span>
            </div>
            <span className="text-xl font-bold gradient-text">Caawi</span>
          </Link>

          <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-md mx-8">
            <div className="relative w-full">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="search"
                placeholder={t('nav.search')}
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-white/50 dark:bg-gray-800/50 focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
            </div>
          </form>

          <nav className="hidden lg:flex items-center gap-6">
            <Link to="/" className="text-sm font-medium hover:text-primary transition-colors">{t('nav.home')}</Link>
            <Link to="/about" className="text-sm font-medium hover:text-primary transition-colors">{t('nav.about')}</Link>
            <Link to="/search" className="text-sm font-medium hover:text-primary transition-colors">{t('nav.campaigns')}</Link>
            <Link to="/contact" className="text-sm font-medium hover:text-primary transition-colors">{t('nav.contact')}</Link>
          </nav>

          <div className="flex items-center gap-2">
            <button onClick={toggleLang} className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800" aria-label="Switch language">
              <GlobeAltIcon className="w-5 h-5" />
            </button>
            <button onClick={toggleTheme} className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800" aria-label="Toggle theme">
              {theme === 'dark' ? <SunIcon className="w-5 h-5" /> : <MoonIcon className="w-5 h-5" />}
            </button>
            {isAuthenticated && (
              <Link to="/dashboard/notifications" className="relative p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800">
                <BellIcon className="w-5 h-5" />
                {unread > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                    {unread > 9 ? '9+' : unread}
                  </span>
                )}
              </Link>
            )}
            {isAuthenticated ? (
              <div className="hidden sm:flex items-center gap-2">
                {user?.role === 'admin' && (
                  <Link to="/admin"><Button variant="ghost" size="sm">{t('nav.admin')}</Button></Link>
                )}
                <Link to="/dashboard"><Button variant="ghost" size="sm">{t('nav.dashboard')}</Button></Link>
                <Link to="/campaigns/create"><Button size="sm">{t('nav.createCampaign')}</Button></Link>
                <Button variant="ghost" size="sm" onClick={logout}>{t('nav.logout')}</Button>
              </div>
            ) : (
              <div className="hidden sm:flex items-center gap-2">
                <Link to="/login"><Button variant="ghost" size="sm">{t('nav.login')}</Button></Link>
                <Link to="/register"><Button size="sm">{t('nav.register')}</Button></Link>
              </div>
            )}
            <button onClick={() => setMobileOpen(!mobileOpen)} className="lg:hidden p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800">
              {mobileOpen ? <XMarkIcon className="w-6 h-6" /> : <Bars3Icon className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {mobileOpen && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="lg:hidden border-t border-gray-200 dark:border-gray-700 px-4 py-4 space-y-3"
        >
          <form onSubmit={handleSearch}>
            <input
              type="search"
              placeholder={t('nav.search')}
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full px-4 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800"
            />
          </form>
          <Link to="/" className="block py-2" onClick={() => setMobileOpen(false)}>{t('nav.home')}</Link>
          <Link to="/about" className="block py-2" onClick={() => setMobileOpen(false)}>{t('nav.about')}</Link>
          <Link to="/search" className="block py-2" onClick={() => setMobileOpen(false)}>{t('nav.campaigns')}</Link>
          {!isAuthenticated ? (
            <>
              <Link to="/login" onClick={() => setMobileOpen(false)}><Button variant="outline" fullWidth>{t('nav.login')}</Button></Link>
              <Link to="/register" onClick={() => setMobileOpen(false)}><Button fullWidth>{t('nav.register')}</Button></Link>
            </>
          ) : (
            <>
              <Link to="/dashboard" onClick={() => setMobileOpen(false)}><Button variant="outline" fullWidth>{t('nav.dashboard')}</Button></Link>
              <Link to="/campaigns/create" onClick={() => setMobileOpen(false)}><Button fullWidth>{t('nav.createCampaign')}</Button></Link>
            </>
          )}
        </motion.div>
      )}
    </header>
  )
}
