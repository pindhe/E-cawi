import type { ComponentType, ReactNode, SVGProps } from 'react'
import { cn } from '@/lib/utils'

interface FormSectionProps {
  title: string
  description?: string
  icon?: ComponentType<SVGProps<SVGSVGElement>>
  children: ReactNode
  className?: string
  variant?: 'default' | 'card'
}

export default function FormSection({
  title,
  description,
  icon: Icon,
  children,
  className,
  variant = 'default',
}: FormSectionProps) {
  return (
    <section
      className={cn(
        'space-y-4',
        variant === 'card' && 'rounded-2xl border border-gray-200 bg-gray-50/50 p-5 dark:border-gray-700 dark:bg-gray-800/30',
        className,
      )}
    >
      <div className={cn(variant === 'default' && 'border-b border-gray-200 pb-4 dark:border-gray-700')}>
        <div className="flex items-start gap-3">
          {Icon && (
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10">
              <Icon className="h-5 w-5 text-primary" />
            </div>
          )}
          <div>
            <h3 className="text-base font-bold text-gray-900 dark:text-white">{title}</h3>
            {description && (
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{description}</p>
            )}
          </div>
        </div>
      </div>
      <div className="space-y-4">{children}</div>
    </section>
  )
}
