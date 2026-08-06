import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowLeftIcon, HeartIcon, ShieldCheckIcon } from '@heroicons/react/24/outline'
import Logo from '@/components/ui/Logo'
import UserAccountMenu from '@/components/auth/UserAccountMenu'
import { useAuth } from '@/contexts/AuthContext'
import { COMMUNITY_BG_SLIDES } from '@/assets/communityImages'
import { cn } from '@/lib/utils'

interface AuthLayoutProps {
  children: React.ReactNode
  title: string
  subtitle?: string
  variant?: 'login' | 'register'
}

const authSlides = COMMUNITY_BG_SLIDES

export default function AuthLayout({ children, title, subtitle, variant = 'login' }: AuthLayoutProps) {
  const [slideIndex, setSlideIndex] = useState(0)
  const { isAuthenticated } = useAuth()

  useEffect(() => {
    const timer = setInterval(() => {
      setSlideIndex(prev => (prev + 1) % authSlides.length)
    }, 6000)
    return () => clearInterval(timer)
  }, [])

  const switchLink = variant === 'register'
    ? { to: '/login', label: 'Sign in' }
    : { to: '/register', label: 'Create account' }

  return (
    <div className="flex min-h-screen min-h-[100dvh] bg-gray-50 dark:bg-gray-950">
      {/* Desktop brand panel */}
      <div className="relative hidden min-h-screen overflow-hidden lg:flex lg:w-[44%] xl:w-1/2">
        <AnimatePresence mode="sync">
          <motion.div
            key={slideIndex}
            initial={{ opacity: 0, scale: 1.06 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.2, ease: 'easeOut' }}
            className="absolute inset-0"
          >
            <img
              src={authSlides[slideIndex].url}
              alt={authSlides[slideIndex].alt}
              className="h-full w-full object-cover"
            />
          </motion.div>
        </AnimatePresence>

        <div className="absolute inset-0 bg-gradient-to-br from-black/85 via-black/70 to-primary/45" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/25" />

        <div className="relative z-10 flex h-full w-full flex-col items-center justify-center p-12 text-center text-white">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="flex max-w-lg flex-col items-center"
          >
            <Logo size="xl" variant="on-dark" tone="light" showTagline linkTo="/" />

            <span className="mt-10 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-sm backdrop-blur-md">
              <span className="h-2 w-2 animate-pulse rounded-full bg-primary" />
              {variant === 'register' ? 'Join the ilacaawi community' : 'Welcome back to ilacaawi'}
            </span>

            <h2 className="mt-8 text-4xl font-bold leading-tight xl:text-5xl">
              Together We Can
              <br />
              Change Lives
            </h2>

            <p className="mt-5 text-lg text-white/85">
              East Africa&apos;s trusted crowdfunding platform.
            </p>

            <div className="mt-10 flex gap-1.5">
              {authSlides.map((_, i) => (
                <span
                  key={i}
                  className={cn(
                    'h-1.5 rounded-full transition-all',
                    i === slideIndex ? 'w-8 bg-primary' : 'w-1.5 bg-white/40',
                  )}
                />
              ))}
            </div>
          </motion.div>

          <p className="absolute bottom-8 text-sm text-white/50">© 2026 ilacaawi · East Africa</p>
        </div>
      </div>

      {/* Form panel — mobile-first */}
      <div className="flex min-h-screen min-h-[100dvh] flex-1 flex-col">
        {/* Mobile hero strip */}
        <div className="relative overflow-hidden lg:hidden">
          <img
            src={authSlides[slideIndex].url}
            alt=""
            className="h-28 w-full object-cover sm:h-32"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/55 to-primary/40" />
          <div className="absolute inset-0 flex items-center justify-between px-4 safe-top">
            <Link
              to="/"
              className="inline-flex min-h-11 items-center gap-1 text-sm font-medium text-white/90 transition hover:text-white"
              aria-label="Back to home"
            >
              <ArrowLeftIcon className="h-5 w-5" />
              Back
            </Link>
            {!isAuthenticated && (
              <Link
                to={switchLink.to}
                className="min-h-11 inline-flex items-center text-sm font-semibold text-white transition hover:text-white/80"
              >
                {switchLink.label}
              </Link>
            )}
            {isAuthenticated && <UserAccountMenu variant="auth" />}
          </div>
        </div>

        {/* Top bar — desktop only (mobile uses hero strip) */}
        <div className={cn(
          'hidden items-center justify-between px-8 py-4 safe-top lg:flex',
          'border-b border-gray-100 dark:border-gray-800',
        )}>
          <Link
            to="/"
            className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-gray-600 transition hover:text-primary dark:text-gray-400"
            aria-label="Back to home"
          >
            <ArrowLeftIcon className="h-5 w-5" />
            <span className="hidden sm:inline">Back</span>
          </Link>
          {isAuthenticated ? (
            <UserAccountMenu variant="auth" />
          ) : (
            <Link
              to={switchLink.to}
              className="min-h-11 inline-flex items-center rounded-[14px] px-3 text-sm font-semibold text-primary transition hover:bg-primary/5"
            >
              {switchLink.label}
            </Link>
          )}
        </div>

        <div className="flex flex-1 items-start justify-center px-4 pb-8 pt-2 sm:px-6 sm:pb-10 lg:items-center lg:px-8 lg:pb-12">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full max-w-[420px]"
          >
            <div className="overflow-hidden rounded-[20px] border border-gray-200/80 bg-white shadow-[0_8px_40px_rgba(0,0,0,0.08)] dark:border-gray-800 dark:bg-gray-900 dark:shadow-[0_8px_40px_rgba(0,0,0,0.35)]">
              <div className="border-b border-gray-100 px-5 py-5 dark:border-gray-800 sm:px-6 sm:py-6">
                <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-3xl">
                  {title}
                </h1>
                {subtitle && (
                  <p className="mt-1.5 text-sm leading-relaxed text-gray-500 dark:text-gray-400">
                    {subtitle}
                  </p>
                )}
              </div>

              <div className="px-5 py-5 sm:px-6 sm:py-6">
                {children}
              </div>

              <div className="flex items-center justify-center gap-4 border-t border-gray-100 bg-gray-50/80 px-5 py-3.5 text-[11px] text-gray-500 dark:border-gray-800 dark:bg-gray-950/50 sm:text-xs">
                <span className="inline-flex items-center gap-1">
                  <ShieldCheckIcon className="h-3.5 w-3.5 text-primary" />
                  Secure
                </span>
                <span className="h-3 w-px bg-gray-300 dark:bg-gray-700" />
                <span className="inline-flex items-center gap-1">
                  <HeartIcon className="h-3.5 w-3.5 text-primary" />
                  Trusted giving
                </span>
              </div>
            </div>

            <p className="mt-4 text-center text-xs text-gray-400 lg:hidden">
              {variant === 'register' ? 'Already have an account?' : 'New to ilacaawi?'}{' '}
              <Link to={switchLink.to} className="font-semibold text-primary hover:underline">
                {switchLink.label}
              </Link>
            </p>
          </motion.div>
        </div>
      </div>
    </div>
  )
}
