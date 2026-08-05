import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowLeftIcon } from '@heroicons/react/24/outline'
import Logo from '@/components/ui/Logo'
import UserAccountMenu from '@/components/auth/UserAccountMenu'
import { useAuth } from '@/contexts/AuthContext'
import { COMMUNITY_BG_SLIDES } from '@/assets/communityImages'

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

  return (
    <div className="flex min-h-screen">
      {/* Brand panel with image background */}
      <div className="relative hidden min-h-screen overflow-hidden lg:flex lg:w-1/2">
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

        <div className="absolute inset-0 bg-gradient-to-br from-black/80 via-black/65 to-primary/40" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/30" />

        <div className="relative z-10 flex h-full w-full flex-col items-center justify-center p-12 text-center text-white">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="flex max-w-lg flex-col items-center"
          >
            <div className="mb-2 flex justify-center">
              <Logo size="xl" variant="on-dark" tone="light" showTagline linkTo="/" />
            </div>

            <span className="mt-10 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-sm backdrop-blur-md">
              <span className="h-2 w-2 rounded-full bg-primary animate-pulse" />
              {variant === 'register' ? 'Join the ilacaawi community' : 'Welcome back to ilacaawi'}
            </span>

            <h2 className="mt-8 text-4xl font-bold leading-tight xl:text-5xl">
              Together We Can<br />Change Lives
            </h2>

            <p className="mt-5 text-lg text-white/85">
              East Africa&apos;s trusted crowdfunding platform.
            </p>

            <div className="mt-10 flex gap-1.5">
              {authSlides.map((_, i) => (
                <span
                  key={i}
                  className={`h-1.5 rounded-full transition-all ${i === slideIndex ? 'w-8 bg-primary' : 'w-1.5 bg-white/40'}`}
                />
              ))}
            </div>
          </motion.div>

          <p className="absolute bottom-8 text-sm text-white/50">© 2026 ilacaawi · East Africa</p>
        </div>
      </div>

      {/* Form panel */}
      <div className="flex min-h-screen flex-1 flex-col bg-white dark:bg-gray-950">
        <div className="flex items-center justify-between p-6 lg:p-8">
          <div className="flex items-center gap-3">
          <Link
            to="/"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-gray-200 text-gray-600 transition hover:border-primary hover:text-primary dark:border-gray-700 dark:text-gray-400"
            aria-label="Back to home"
          >
            <ArrowLeftIcon className="h-5 w-5" />
          </Link>
          <Logo size="sm" className="lg:hidden" linkTo="/" />
          </div>
          {isAuthenticated ? (
            <UserAccountMenu variant="auth" />
          ) : (
          <Link
            to={variant === 'register' ? '/login' : '/register'}
            className="text-sm font-semibold text-primary hover:underline"
          >
            {variant === 'register' ? 'Sign in' : 'Create account'}
          </Link>
          )}
        </div>

        <div className="flex flex-1 items-center justify-center px-6 pb-12">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full max-w-md"
          >
            <div className="mb-8">
              <h1 className="mb-2 text-3xl font-bold">{title}</h1>
              {subtitle && <p className="text-gray-500 dark:text-gray-400">{subtitle}</p>}
            </div>
            {children}
          </motion.div>
        </div>
      </div>
    </div>
  )
}
