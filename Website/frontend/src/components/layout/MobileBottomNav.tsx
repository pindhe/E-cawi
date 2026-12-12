import { Link, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import {
  HomeIcon,
  InformationCircleIcon,
  MegaphoneIcon,
  PlusCircleIcon,
  RectangleStackIcon,
} from '@heroicons/react/24/outline'
import {
  HomeIcon as HomeSolid,
  InformationCircleIcon as InfoSolid,
  MegaphoneIcon as MegaphoneSolid,
  RectangleStackIcon as StackSolid,
} from '@heroicons/react/24/solid'
import { cn } from '@/lib/utils'
import { useAuth } from '@/contexts/AuthContext'
import { useOpenCreateCampaignFromHere } from '@/hooks/useOpenCreateCampaignFromHere'

export function shouldShowMobileBottomNav(pathname: string): boolean {
  if (/\/donate$/.test(pathname)) return false
  if (pathname.startsWith('/admin')) return false
  if (pathname.startsWith('/login') || pathname.startsWith('/register')) return false
  if (pathname.startsWith('/forgot-password') || pathname.startsWith('/reset-password')) return false
  // Campaign detail renders its own sticky Donate action bar at the bottom on mobile
  if (/^\/campaigns\/[^/]+$/.test(pathname) && pathname !== '/campaigns/create') return false
  return true
}

export default function MobileBottomNav() {
  const { t } = useTranslation()
  const location = useLocation()
  const { isAuthenticated } = useAuth()
  const openCreateModal = useOpenCreateCampaignFromHere()

  if (!shouldShowMobileBottomNav(location.pathname)) return null

  const isHome = location.pathname === '/'
  const isCampaigns =
    location.pathname.startsWith('/search') ||
    (location.pathname.startsWith('/campaigns/') && !location.pathname.includes('/create'))
  const isFourthActive = isAuthenticated
    ? location.pathname.startsWith('/my-campaigns')
    : location.pathname === '/about'

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200/90 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-lg md:hidden dark:border-slate-800/90 dark:bg-[#0b1120]/95"
    >
      <div className="mx-auto grid h-14 max-w-md grid-cols-4 items-center">
        <Link
          to="/"
          className={cn(
            'flex min-h-[44px] flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors',
            isHome ? 'text-primary font-semibold' : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white',
          )}
        >
          {isHome ? <HomeSolid className="h-5 w-5" /> : <HomeIcon className="h-5 w-5" />}
          <span className="truncate">{t('nav.home')}</span>
        </Link>

        <Link
          to="/search"
          className={cn(
            'flex min-h-[44px] flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors',
            isCampaigns ? 'text-primary font-semibold' : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white',
          )}
        >
          {isCampaigns ? <MegaphoneSolid className="h-5 w-5" /> : <MegaphoneIcon className="h-5 w-5" />}
          <span className="truncate">{t('nav.campaigns')}</span>
        </Link>

        {isAuthenticated ? (
          <button
            type="button"
            onClick={openCreateModal}
            className="flex min-h-[44px] flex-col items-center justify-center gap-0.5 text-[11px] font-semibold text-primary transition-colors hover:text-primary-dark"
          >
            <PlusCircleIcon className="h-5 w-5" />
            <span className="truncate">Start</span>
          </button>
        ) : (
          <Link
            to="/register"
            className="flex min-h-[44px] flex-col items-center justify-center gap-0.5 text-[11px] font-semibold text-primary transition-colors hover:text-primary-dark"
          >
            <PlusCircleIcon className="h-5 w-5" />
            <span className="truncate">Start</span>
          </Link>
        )}

        {isAuthenticated ? (
          <Link
            to="/my-campaigns"
            className={cn(
              'flex min-h-[44px] flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors',
              isFourthActive ? 'text-primary font-semibold' : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white',
            )}
          >
            {isFourthActive ? <StackSolid className="h-5 w-5" /> : <RectangleStackIcon className="h-5 w-5" />}
            <span className="truncate">My Causes</span>
          </Link>
        ) : (
          <Link
            to="/about"
            className={cn(
              'flex min-h-[44px] flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors',
              isFourthActive ? 'text-primary font-semibold' : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white',
            )}
          >
            {isFourthActive ? <InfoSolid className="h-5 w-5" /> : <InformationCircleIcon className="h-5 w-5" />}
            <span className="truncate">{t('nav.about')}</span>
          </Link>
        )}
      </div>
    </nav>
  )
}
