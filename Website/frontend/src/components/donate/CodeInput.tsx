import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type KeyboardEvent,
  type ClipboardEvent,
  type FocusEvent,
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
  /** Read-only while verifying — keeps digits visible but blocks edits */
  locked?: boolean
  error?: boolean
  masked?: boolean
  autoFocus?: boolean
  variant?: 'default' | 'zaad' | 'edahab'
  shakeTrigger?: number
  /** All digits verified — green success styling (digits stay visible) */
  success?: boolean
  /** Smaller boxes for 6-digit OTP */
  compact?: boolean
}

const CodeInput = forwardRef<CodeInputHandle, CodeInputProps>(function CodeInput(
  {
    length,
    value,
    onChange,
    disabled = false,
    locked = false,
    error = false,
    masked = false,
    autoFocus = false,
    variant = 'default',
    shakeTrigger = 0,
    success = false,
    compact = false,
  },
  ref,
) {
  const inputsRef = useRef<(HTMLInputElement | null)[]>([])
  const [focusedIndex, setFocusedIndex] = useState(0)
  const [shaking, setShaking] = useState(false)
  const isBlocked = disabled || locked || success

  useImperativeHandle(ref, () => ({
    focusFirst: () => {
      requestAnimationFrame(() => {
        inputsRef.current[0]?.focus()
        setFocusedIndex(0)
      })
    },
  }))

  useEffect(() => {
    if (autoFocus && !isBlocked) {
      const t = setTimeout(() => {
        inputsRef.current[0]?.focus()
        setFocusedIndex(0)
      }, 120)
      return () => clearTimeout(t)
    }
  }, [autoFocus, isBlocked])

  useEffect(() => {
    if (shakeTrigger > 0) {
      setShaking(true)
      const t = setTimeout(() => setShaking(false), 480)
      requestAnimationFrame(() => {
        inputsRef.current[0]?.focus()
        setFocusedIndex(0)
      })
      return () => clearTimeout(t)
    }
  }, [shakeTrigger])

  const focusRing =
    variant === 'zaad'
      ? 'focus:border-green-500 focus:ring-green-500/30'
      : variant === 'edahab'
        ? 'focus:border-orange-500 focus:ring-orange-500/30'
        : 'focus:border-primary focus:ring-primary/30'

  const activeBorder =
    variant === 'zaad'
      ? 'border-green-500 ring-4 ring-green-500/25'
      : variant === 'edahab'
        ? 'border-orange-500 ring-4 ring-orange-500/25'
        : 'border-primary ring-4 ring-primary/25'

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

  const successBorder =
    variant === 'zaad'
      ? 'border-green-500 bg-green-50 text-green-700 dark:bg-green-950/40 dark:text-green-400'
      : variant === 'edahab'
        ? 'border-orange-500 bg-orange-50 text-orange-700 dark:bg-orange-950/40 dark:text-orange-400'
        : 'border-green-500 bg-green-50 text-green-700'

  const buildPin = (index: number, char: string) => {
    const chars: string[] = []
    for (let i = 0; i < length; i += 1) {
      chars.push(value[i] ?? '')
    }
    chars[index] = char
    return chars.join('').slice(0, length)
  }

  const setDigitAt = (index: number, char: string) => {
    onChange(buildPin(index, char))
  }

  const focusInput = (index: number) => {
    const clamped = Math.max(0, Math.min(length - 1, index))
    requestAnimationFrame(() => {
      inputsRef.current[clamped]?.focus()
      setFocusedIndex(clamped)
    })
  }

  const handleDigit = (index: number, raw: string) => {
    if (isBlocked) return
    const digit = raw.replace(/\D/g, '').slice(-1)
    if (!digit) return

    setDigitAt(index, digit)
    if (index < length - 1) {
      focusInput(index + 1)
    }
  }

  const handleKeyDown = (index: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (isBlocked) {
      e.preventDefault()
      return
    }

    if (e.key === 'Backspace') {
      e.preventDefault()
      const chars: string[] = []
      for (let i = 0; i < length; i += 1) chars.push(value[i] ?? '')

      if (chars[index]) {
        chars[index] = ''
        onChange(chars.join('').slice(0, length))
      } else if (index > 0) {
        chars[index - 1] = ''
        onChange(chars.join('').slice(0, length))
        focusInput(index - 1)
      }
      return
    }

    if (e.key === 'ArrowLeft') focusInput(index - 1)
    if (e.key === 'ArrowRight') focusInput(index + 1)
  }

  const handlePaste = (e: ClipboardEvent<HTMLInputElement>) => {
    if (isBlocked) return
    e.preventDefault()
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, length)
    if (!pasted) return
    onChange(pasted)
    focusInput(Math.min(pasted.length, length - 1))
  }

  const handleFocus = (index: number, e: FocusEvent<HTMLInputElement>) => {
    setFocusedIndex(index)
    e.target.select()
  }

  return (
    <div className={cn(
      'flex justify-center',
      compact ? 'gap-1.5 sm:gap-2' : 'gap-2.5 sm:gap-3',
      shaking && 'animate-shake',
    )}>
      {Array.from({ length }).map((_, i) => {
        const digit = value[i] || ''
        const filled = !!digit
        const isActive = focusedIndex === i && !isBlocked

        return (
          <div key={i} className="relative">
            {masked && filled && !success && (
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
              type="text"
              inputMode="numeric"
              autoComplete={length === 4 ? 'off' : 'one-time-code'}
              maxLength={1}
              disabled={disabled}
              readOnly={locked}
              value={masked ? '' : digit}
              onChange={e => handleDigit(i, e.target.value)}
              onKeyDown={e => handleKeyDown(i, e)}
              onPaste={handlePaste}
              onFocus={e => handleFocus(i, e)}
              className={cn(
                compact
                  ? 'h-12 w-10 rounded-xl border-2 text-center text-xl font-bold tabular-nums sm:h-[3.25rem] sm:w-11 sm:text-2xl'
                  : 'h-[3.75rem] w-[3rem] rounded-2xl border-2 text-center text-2xl font-bold tabular-nums sm:h-16 sm:w-[3.25rem]',
                'transition-all duration-150',
                'bg-gray-50 text-gray-900 dark:bg-gray-800 dark:text-white',
                'focus:outline-none focus:ring-4',
                focusRing,
                masked && 'caret-transparent text-transparent',
                error
                  ? 'border-red-400 bg-red-50/50 dark:bg-red-950/20'
                  : success && filled
                    ? successBorder
                    : isActive
                      ? activeBorder
                      : filled
                        ? filledBorder
                        : 'border-gray-200 dark:border-gray-600',
                (locked || success) && 'cursor-default opacity-100',
                disabled && 'cursor-not-allowed opacity-50',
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
