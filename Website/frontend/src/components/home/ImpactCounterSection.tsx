import { useEffect, useRef, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useInView } from 'framer-motion'
import {
  BanknotesIcon,
  CheckBadgeIcon,
  MapPinIcon,
  UserGroupIcon,
} from '@heroicons/react/24/outline'
import { getPublicStats } from '@/services/campaignService'
import { formatCurrency } from '@/lib/utils'

interface AnimatedCounterProps {
  value: number
  isCurrency?: boolean
  suffix?: string
}

function AnimatedCounter({ value, isCurrency = false, suffix = '' }: AnimatedCounterProps) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, amount: 0.35 })
  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches

  const [displayValue, setDisplayValue] = useState(0)
  const previousValueRef = useRef(0)

  useEffect(() => {
    if (!inView || prefersReducedMotion) return

    const startValue = previousValueRef.current
    const delta = value - startValue
    if (delta === 0) return

    const durationMs = 1350
    let frameId = 0
    const startTime = performance.now()

    const tick = (now: number) => {
      const elapsed = now - startTime
      const progress = Math.min(elapsed / durationMs, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      const current = Math.round(startValue + delta * eased)
      setDisplayValue(current)

      if (progress < 1) {
        frameId = requestAnimationFrame(tick)
      } else {
        previousValueRef.current = value
      }
    }

    frameId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frameId)
  }, [inView, prefersReducedMotion, value])

  const shownValue = prefersReducedMotion ? value : displayValue
  const formatted = isCurrency
    ? formatCurrency(shownValue)
    : shownValue.toLocaleString('en-US')

  return (
    <span ref={ref} className="tabular-nums">
      {formatted}
      {suffix}
    </span>
  )
}

export default function ImpactCounterSection() {
  const { data: stats, isLoading } = useQuery({
    queryKey: ['public-stats'],
    queryFn: getPublicStats,
    staleTime: 60 * 1000,
    refetchInterval: 60 * 1000,
  })

  const metrics = [
    {
      id: 'funds-raised',
      label: 'Total Funds Raised',
      value: stats?.total_raised ?? 0,
      isCurrency: true,
      suffix: '+',
      caption: 'Direct local & diaspora support',
      icon: BanknotesIcon,
      accentClass: 'text-primary bg-primary/10',
    },
    {
      id: 'successful-campaigns',
      label: 'Successful Campaigns',
      value: stats?.total_campaigns ?? 0,
      isCurrency: false,
      suffix: '+',
      caption: 'Verified medical, school & relief causes',
      icon: CheckBadgeIcon,
      accentClass: 'text-secondary bg-secondary/10',
    },
    {
      id: 'active-donors',
      label: 'Active Donors',
      value: stats?.total_donors ?? 0,
      isCurrency: false,
      suffix: '+',
      caption: 'Community supporters across East Africa',
      icon: UserGroupIcon,
      accentClass: 'text-amber-600 dark:text-amber-400 bg-amber-500/10',
    },
    {
      id: 'cities-reached',
      label: 'Cities Reached',
      value: stats?.total_cities ?? 0,
      isCurrency: false,
      suffix: '',
      caption: 'Hargeisa, Burao, Berbera, Borama & Gabiley',
      icon: MapPinIcon,
      accentClass: 'text-sky-600 dark:text-sky-400 bg-sky-500/10',
    },
  ]

  return (
    <section
      aria-label="East Africa Impact Statistics"
      className="border-b border-slate-200/80 bg-white py-10 dark:border-slate-800/80 dark:bg-[#0b1120] sm:py-12"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 safe-x">
        <div className="mb-7 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
              East Africa Impact
            </p>
            <h2 className="mt-1 font-display text-xl font-extrabold tracking-tight text-slate-950 dark:text-white sm:text-2xl">
              Live Community Momentum
            </h2>
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Updated directly from verified campaigns and donations across the region.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 lg:gap-5">
          {metrics.map(metric => (
            <div
              key={metric.id}
              className="rounded-2xl border border-slate-200/90 bg-[#fafaf9] p-4 transition-colors hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900/60 dark:hover:border-slate-700 sm:p-6"
            >
              <div className="flex items-start justify-between gap-2 sm:items-center sm:gap-3">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 sm:text-xs">
                  {metric.label}
                </span>
                <div
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg sm:h-9 sm:w-9 ${metric.accentClass}`}
                >
                  <metric.icon className="h-4 w-4 sm:h-5 sm:w-5" />
                </div>
              </div>

              <div className="mt-3 font-display text-xl font-extrabold tracking-tight text-slate-950 dark:text-white sm:mt-4 sm:text-3xl lg:text-4xl">
                {isLoading ? (
                  <span className="inline-block h-8 w-20 animate-pulse rounded-lg bg-slate-200 dark:bg-slate-800 sm:h-9 sm:w-28" />
                ) : (
                  <AnimatedCounter
                    value={metric.value}
                    isCurrency={metric.isCurrency}
                    suffix={metric.suffix}
                  />
                )}
              </div>

              <p className="mt-1.5 text-[11px] leading-snug text-slate-600 dark:text-slate-400 sm:mt-2 sm:text-sm sm:leading-relaxed">
                {metric.caption}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
