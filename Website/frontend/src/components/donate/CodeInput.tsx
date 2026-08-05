import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  type KeyboardEvent,
  type ClipboardEvent,
} from 'react'
import { cn } from '@/lib/utils'

export interface CodeInputHandle {
  focusFirst: () => void
}

interface CodeInputProps {
  length: number
  value: string
  onChange: (value: string) => void
  disabled?: boolean
  error?: boolean
  masked?: boolean
  autoFocus?: boolean
  variant?: 'default' | 'zaad' | 'edahab'
  /** Increment to re-run shake animation and focus the first box (e.g. after failed validation). */
  shakeTrigger?: number
}

const CodeInput = forwardRef<CodeInputHandle, CodeInputProps>(function CodeInput(
  {
    length,
    value,
    onChange,
    disabled = false,
    error = false,
    masked = false,
    autoFocus = false,
    variant = 'default',
    shakeTrigger = 0,
  },
  ref,
) {
  const inputsRef = useRef<(HTMLInputElement | null)[]>([])

  useImperativeHandle(ref, () => ({
    focusFirst: () => {
      requestAnimationFrame(() => inputsRef.current[0]?.focus())
    },
  }))

  useEffect(() => {
    if (autoFocus) {
      const t = setTimeout(() => inputsRef.current[0]?.focus(), 100)
      return () => clearTimeout(t)
    }
  }, [autoFocus])

  useEffect(() => {
    if (shakeTrigger > 0) {
      requestAnimationFrame(() => inputsRef.current[0]?.focus())
    }
  }, [shakeTrigger])

  const focusRing =
    variant === 'zaad'
      ? 'focus:ring-green-500/40 focus:border-green-500'
      : variant === 'edahab'
        ? 'focus:ring-orange-500/40 focus:border-orange-500'
        : 'focus:ring-primary/50 focus:border-primary'

  const filledBorder =
    variant === 'zaad'
      ? 'border-green-400 bg-white dark:border-green-600 dark:bg-gray-800'
      : variant === 'edahab'
        ? 'border-orange-400 bg-white dark:border-orange-600 dark:bg-gray-800'
        : 'border-gray-300 bg-white dark:border-gray-500 dark:bg-gray-800'

  const dotColor =
    variant === 'zaad'
      ? 'text-green-700 dark:text-green-400'
      : variant === 'edahab'
        ? 'text-orange-600 dark:text-orange-400'
        : 'text-gray-900 dark:text-white'

  const update = (index: number, char: string) => {
    const arr = value.split('')
    while (arr.length < length) arr.push('')
    arr[index] = char
    const next = arr.join('').replace(/\s/g, '').slice(0, length)
    onChange(next)
    if (char && index < length - 1) {
      requestAnimationFrame(() => inputsRef.current[index + 1]?.focus())
    }
  }

  const handleKeyDown = (index: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace') {
      e.preventDefault()
      const arr = value.split('')
      while (arr.length < length) arr.push('')

      if (arr[index]) {
        arr[index] = ''
        onChange(arr.join('').slice(0, length))
      } else if (index > 0) {
        arr[index - 1] = ''
        onChange(arr.join('').slice(0, length))
        requestAnimationFrame(() => inputsRef.current[index - 1]?.focus())
      }
      return
    }

    if (e.key === 'ArrowLeft' && index > 0) inputsRef.current[index - 1]?.focus()
    if (e.key === 'ArrowRight' && index < length - 1) inputsRef.current[index + 1]?.focus()
  }

  const handlePaste = (e: ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault()
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, length)
    if (!pasted) return
    onChange(pasted)
    const focusIdx = Math.min(pasted.length, length) - 1
    requestAnimationFrame(() => inputsRef.current[Math.max(0, focusIdx)]?.focus())
  }

  return (
    <div
      key={shakeTrigger}
      className={cn('flex justify-center gap-2.5 sm:gap-3', error && shakeTrigger > 0 && 'animate-shake')}
    >
      {Array.from({ length }).map((_, i) => {
        const digit = value[i] || ''
        const filled = !!digit

        return (
          <div key={i} className="relative">
            {masked && filled && (
              <span
                className={cn(
                  'pointer-events-none absolute inset-0 flex items-center justify-center text-3xl font-bold leading-none select-none',
                  dotColor,
                )}
                aria-hidden
              >
                •
              </span>
            )}
            <input
              ref={el => { inputsRef.current[i] = el }}
              type="tel"
              inputMode="numeric"
              pattern="[0-9]*"
              autoComplete={length === 4 ? 'off' : 'one-time-code'}
              maxLength={1}
              disabled={disabled}
              value={masked ? '' : digit}
              onChange={e => {
                const raw = e.target.value.replace(/\D/g, '').slice(-1)
                update(i, raw)
              }}
              onKeyDown={e => handleKeyDown(i, e)}
              onPaste={handlePaste}
              onFocus={e => e.target.select()}
              className={cn(
                'h-[3.75rem] w-[3rem] rounded-2xl border-2 text-center text-2xl font-bold transition-all duration-150 sm:h-16 sm:w-[3.25rem]',
                'bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white',
                'focus:outline-none focus:ring-4',
                focusRing,
                masked && 'caret-transparent text-transparent',
                error
                  ? 'border-red-400 bg-red-50/50 dark:bg-red-950/20'
                  : filled
                    ? filledBorder
                    : 'border-gray-200 dark:border-gray-600',
                disabled && 'cursor-not-allowed opacity-60',
              )}
              aria-label={`Digit ${i + 1} of ${length}`}
              aria-invalid={error}
            />
          </div>
        )
      })}
    </div>
  )
})

export default CodeInput
