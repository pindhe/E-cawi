import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useTheme } from '@/contexts/ThemeContext'
import { cn } from '@/lib/utils'
import logoLight from '@/assets/images/Red White Simple Volunteer Community Logo.jpg'
import logoDark from '@/assets/images/Red_White_Simple_Volunteer_Community_Logo-removebg-preview.png'

type LogoSize = 'sm' | 'md' | 'lg' | 'xl'
type LogoVariant = 'default' | 'on-dark' | 'on-light'

const sizeMap = {
  sm: { icon: 'w-8 h-8', text: 'text-lg', gap: 'gap-2' },
  md: { icon: 'w-10 h-10', text: 'text-xl', gap: 'gap-2.5' },
  lg: { icon: 'w-11 h-11', text: 'text-2xl', gap: 'gap-3' },
  xl: { icon: 'w-16 h-16', text: 'text-3xl', gap: 'gap-4' },
} as const

interface LogoProps {
  size?: LogoSize
  showText?: boolean
  showTagline?: boolean
  variant?: LogoVariant
  tone?: 'default' | 'light'
  hideTextOnMobile?: boolean
  className?: string
  linkTo?: string | false
  onClick?: () => void
}

function resolveLogoSrc(theme: 'light' | 'dark', variant: LogoVariant): string {
  if (variant === 'on-dark') return logoDark
  if (variant === 'on-light') return logoLight
  return theme === 'dark' ? logoDark : logoLight
}

export default function Logo({
  size = 'md',
  showText = true,
  showTagline = false,
  variant = 'default',
  tone = 'default',
  hideTextOnMobile = false,
  className,
  linkTo = '/',
  onClick,
}: LogoProps) {
  const { theme } = useTheme()
  const logoSrc = resolveLogoSrc(theme, variant)
  const sizes = sizeMap[size]

  const iconFrameClass = cn(
    'relative shrink-0 rounded-xl overflow-hidden transition-all duration-300',
    sizes.icon,
    variant === 'on-dark' && 'bg-white/15 backdrop-blur-sm ring-2 ring-white/25 shadow-lg shadow-black/20',
    variant === 'default' && theme === 'dark' && 'ring-1 ring-white/10 bg-white/5',
    variant === 'default' && theme === 'light' && 'shadow-sm shadow-primary/10',
  )

  const content = (
    <>
      <div className={iconFrameClass} aria-hidden>
        <AnimatePresence mode="wait">
          <motion.img
            key={logoSrc}
            src={logoSrc}
            alt=""
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.04 }}
            transition={{ duration: 0.25 }}
            className="w-full h-full object-contain p-0.5"
          />
        </AnimatePresence>
      </div>
      {showText && (
        <div className={cn('min-w-0', hideTextOnMobile && 'hidden sm:block')}>
          <span
            className={cn(
              'font-bold leading-none block',
              sizes.text,
              tone === 'light' ? 'text-white' : 'gradient-text',
            )}
          >
            ilacaawi
          </span>
          {showTagline && (
            <span
              className={cn(
                'block text-[10px] font-medium tracking-widest uppercase mt-0.5',
                tone === 'light'
                  ? 'text-white/80'
                  : 'text-gray-900 dark:text-white',
              )}
            >
              East Africa
            </span>
          )}
        </div>
      )}
    </>
  )

  const wrapperClass = cn('flex items-center group', sizes.gap, className)

  if (linkTo === false) {
    return (
      <div className={wrapperClass} aria-label="ilacaawi">
        {content}
      </div>
    )
  }

  return (
    <Link
      to={linkTo}
      onClick={onClick}
      className={wrapperClass}
      aria-label="ilacaawi — home"
    >
      {content}
    </Link>
  )
}
