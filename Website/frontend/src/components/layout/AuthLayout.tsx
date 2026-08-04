import { motion } from 'framer-motion'
import { SunIcon, MoonIcon } from '@heroicons/react/24/outline'
import { useTheme } from '@/contexts/ThemeContext'
import Logo from '@/components/ui/Logo'

interface AuthLayoutProps {
  children: React.ReactNode
  title: string
  subtitle?: string
}

export default function AuthLayout({ children, title, subtitle }: AuthLayoutProps) {
  const { theme, toggleTheme } = useTheme()

  return (
    <div className="min-h-screen flex">
      {/* Brand panel */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-gradient-to-br from-primary via-brand-heart to-secondary">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-20 left-20 w-72 h-72 bg-white rounded-full blur-3xl" />
          <div className="absolute bottom-20 right-20 w-96 h-96 bg-accent rounded-full blur-3xl" />
        </div>
        <div className="relative z-10 flex flex-col justify-between p-12 text-white w-full">
          <Logo size="lg" variant="on-dark" tone="light" showTagline={false} />
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <h2 className="text-4xl font-bold leading-tight mb-4">
              Together We Can<br />Change Lives
            </h2>
            <p className="text-white/80 text-lg max-w-md">
              Somaliland's trusted crowdfunding platform for medical, education, emergency, and community causes.
            </p>
            <div className="grid grid-cols-3 gap-4 mt-10">
              {[
                { value: '150+', label: 'Campaigns' },
                { value: '$2M+', label: 'Raised' },
                { value: '10K+', label: 'Donors' },
              ].map(stat => (
                <div key={stat.label} className="bg-white/10 backdrop-blur rounded-xl p-4">
                  <div className="text-2xl font-bold">{stat.value}</div>
                  <div className="text-sm text-white/70">{stat.label}</div>
                </div>
              ))}
            </div>
          </motion.div>
          <p className="text-white/50 text-sm">© 2026 Caawi · Somaliland</p>
        </div>
      </div>

      {/* Form panel */}
      <div className="flex-1 flex flex-col min-h-screen bg-white dark:bg-gray-950">
        <div className="flex items-center justify-between p-6 lg:p-8">
          <Logo size="sm" className="lg:hidden" />
          <div className="lg:ml-auto">
            <button
              type="button"
              onClick={toggleTheme}
              className="p-2.5 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <SunIcon className="w-5 h-5" /> : <MoonIcon className="w-5 h-5" />}
            </button>
          </div>
        </div>

        <div className="flex-1 flex items-center justify-center px-6 pb-12">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full max-w-md"
          >
            <div className="mb-8">
              <h1 className="text-3xl font-bold mb-2">{title}</h1>
              {subtitle && <p className="text-gray-500 dark:text-gray-400">{subtitle}</p>}
            </div>
            {children}
          </motion.div>
        </div>
      </div>
    </div>
  )
}
