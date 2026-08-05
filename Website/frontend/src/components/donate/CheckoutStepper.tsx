import { cn } from '@/lib/utils'
import { CheckIcon } from '@heroicons/react/24/solid'

export interface CheckoutStep {
  id: number
  label: string
  title: string
}

interface CheckoutStepperProps {
  steps: CheckoutStep[]
  currentStep: number
  className?: string
}

export default function CheckoutStepper({ steps, currentStep, className }: CheckoutStepperProps) {
  return (
    <div className={cn('w-full', className)}>
      <div className="flex items-center justify-between">
        {steps.map((step, index) => {
          const done = currentStep > step.id
          const active = currentStep === step.id
          const last = index === steps.length - 1

          return (
            <div key={step.id} className={cn('flex flex-1 items-center', last && 'flex-none')}>
              <div className="flex flex-col items-center gap-2">
                <div
                  className={cn(
                    'flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold transition-all',
                    done && 'bg-secondary text-white shadow-md shadow-secondary/30',
                    active && 'bg-primary text-white shadow-lg shadow-primary/30 ring-4 ring-primary/20',
                    !done && !active && 'border-2 border-gray-200 bg-white text-gray-400 dark:border-gray-700 dark:bg-gray-900',
                  )}
                >
                  {done ? <CheckIcon className="h-5 w-5" /> : step.id}
                </div>
                <span
                  className={cn(
                    'hidden text-xs font-semibold sm:block',
                    active ? 'text-primary' : done ? 'text-secondary' : 'text-gray-400',
                  )}
                >
                  {step.label}
                </span>
              </div>
              {!last && (
                <div
                  className={cn(
                    'mx-2 h-0.5 flex-1 rounded-full sm:mx-4',
                    done ? 'bg-secondary' : 'bg-gray-200 dark:bg-gray-700',
                  )}
                />
              )}
            </div>
          )
        })}
      </div>
      <p className="mt-4 text-center text-sm font-medium text-gray-500 sm:hidden">
        Step {currentStep} of {steps.length}: {steps.find(s => s.id === currentStep)?.label}
      </p>
    </div>
  )
}

export const CHECKOUT_STEPS: CheckoutStep[] = [
  { id: 1, label: 'Amount', title: 'Donation Amount' },
  { id: 2, label: 'Payment', title: 'Payment Method' },
]
