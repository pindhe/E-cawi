import { CheckIcon } from '@heroicons/react/24/solid'
import type { ComponentType, SVGProps } from 'react'
import { cn } from '@/lib/utils'

export interface FormStep {
  id: string
  title: string
  icon: ComponentType<SVGProps<SVGSVGElement>>
}

interface FormStepperProps {
  steps: FormStep[]
  currentStep: number
  onStepClick?: (index: number) => void
  compact?: boolean
}

export default function FormStepper({ steps, currentStep, onStepClick, compact }: FormStepperProps) {
  return (
    <nav aria-label="Form progress" className="w-full">
      <ol className={cn('flex items-center', compact ? 'gap-1' : 'gap-2')}>
        {steps.map((step, index) => {
          const done = index < currentStep
          const active = index === currentStep
          const Icon = step.icon
          const clickable = onStepClick && index < currentStep

          return (
            <li key={step.id} className="flex flex-1 items-center">
              <button
                type="button"
                disabled={!clickable}
                onClick={() => clickable && onStepClick?.(index)}
                className={cn(
                  'group flex w-full flex-col items-center gap-2 text-center',
                  clickable && 'cursor-pointer',
                  !clickable && 'cursor-default',
                )}
              >
                <span
                  className={cn(
                    'flex h-10 w-10 items-center justify-center rounded-full border-2 transition-all',
                    done && 'border-primary bg-primary text-white shadow-md shadow-primary/25',
                    active && 'border-primary bg-primary/10 text-primary ring-4 ring-primary/15',
                    !done && !active && 'border-gray-200 bg-white text-gray-400 dark:border-gray-700 dark:bg-gray-800',
                  )}
                >
                  {done ? <CheckIcon className="h-5 w-5" /> : <Icon className="h-5 w-5" />}
                </span>
                {!compact && (
                  <span
                    className={cn(
                      'hidden text-xs font-semibold sm:block',
                      active ? 'text-primary' : done ? 'text-gray-700 dark:text-gray-300' : 'text-gray-400',
                    )}
                  >
                    {step.title}
                  </span>
                )}
              </button>
              {index < steps.length - 1 && (
                <div
                  className={cn(
                    'mx-1 h-0.5 flex-1 rounded-full transition-colors sm:mx-2',
                    index < currentStep ? 'bg-primary' : 'bg-gray-200 dark:bg-gray-700',
                  )}
                  aria-hidden
                />
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
