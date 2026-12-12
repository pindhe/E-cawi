import { Link } from 'react-router-dom'
import { useTheme } from '@/contexts/ThemeContext'
import { cn } from '@/lib/utils'

type LogoSize = 'sm' | 'md' | 'lg' | 'xl'
type LogoVariant = 'default' | 'on-dark' | 'on-light'

const sizeMap = {
  sm: { icon: 'w-8 h-8', text: 'text-lg', gap: 'gap-2' },
  md: { icon: 'w-9 h-9', text: 'text-xl', gap: 'gap-2.5' },
  lg: { icon: 'w-11 h-11', text: 'text-2xl', gap: 'gap-3' },
  xl: { icon: 'w-14 h-14', text: 'text-3xl', gap: 'gap-3.5' },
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

function ECawiMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn('h-full w-full', className)}
      aria-hidden
    >
      <defs>
        <linearGradient id="ecawi-brand-grad" x1="4" y1="2" x2="36" y2="38" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F04438" />
          <stop offset="100%" stopColor="#C62828" />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="10" fill="url(#ecawi-brand-grad)" />
      <rect x="0.75" y="0.75" width="38.5" height="38.5" rx="9.25" stroke="white" strokeOpacity="0.18" strokeWidth="1.5" />
      {/* Stylized E + rising support arc */}
      <path
        d="M11.5 12.5C11.5 11.3954 12.3954 10.5 13.5 10.5H27C28.1046 10.5 29 11.3954 29 12.5C29 13.6046 28.1046 14.5 27 14.5H15.5V18H24.25C25.3546 18 26.25 18.8954 26.25 20C26.25 21.1046 25.3546 22 24.25 22H15.5V25.5H27C28.1046 25.5 29 26.3954 29 27.5C29 28.6046 28.1046 29.5 27 29.5H13.5C12.3954 29.5 11.5 28.6046 11.5 27.5V12.5Z"
        fill="white"
      />
      <circle cx="29.25" cy="20" r="2.25" fill="#FDE047" />
    </svg>
  )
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
  const sizes = sizeMap[size]

  const iconFrameClass = cn(
    'relative shrink-0 rounded-xl overflow-hidden shadow-sm transition-transform duration-200 group-hover:scale-[1.03]',
    sizes.icon,
    variant === 'on-dark' && 'ring-1 ring-white/25',
    variant === 'default' && theme === 'dark' && 'ring-1 ring-white/10',
    variant === 'default' && theme === 'light' && 'ring-1 ring-black/5',
  )

  const content = (
    <>
      <div className={iconFrameClass} aria-hidden>
        <ECawiMark />
      </div>
      {showText && (
        <div className={cn('min-w-0', hideTextOnMobile && 'hidden sm:block')}>
          <span
            className={cn(
              'font-display font-extrabold tracking-tight leading-none block whitespace-nowrap',
              sizes.text,
              tone === 'light' ? 'text-white' : 'text-slate-950 dark:text-white',
            )}
          >
            E-<span className="text-primary">cawi</span>
          </span>
          {showTagline && (
            <span
              className={cn(
                'block text-[10px] font-semibold tracking-widest uppercase mt-1',
                tone === 'light'
                  ? 'text-white/80'
                  : 'text-slate-500 dark:text-slate-400',
              )}
            >
              East Africa
            </span>
          )}
        </div>
      )}
    </>
  )

  const wrapperClass = cn('inline-flex items-center shrink-0 group', sizes.gap, className)

  if (linkTo === false) {
    return (
      <div className={wrapperClass} aria-label="E-cawi">
        {content}
      </div>
    )
  }

  return (
    <Link
      to={linkTo}
      onClick={onClick}
      className={wrapperClass}
      aria-label="E-cawi — home"
    >
      {content}
    </Link>
  )
}
