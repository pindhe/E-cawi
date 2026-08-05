import { useRef, useEffect, type KeyboardEvent, type ClipboardEvent } from 'react'
import { cn } from '@/lib/utils'

interface CodeInputProps {
  length: number
  value: string
  onChange: (value: string) => void
  disabled?: boolean
  error?: boolean
  masked?: boolean
  autoFocus?: boolean
  variant?: 'default' | 'zaad' | 'edahab'
}

export default function CodeInput({
  length,
  value,
  onChange,
  disabled = false,
  error = false,
  masked = false,
  autoFocus = false,
  variant = 'default',
}: CodeInputProps) {
  const inputsRef = useRef<(HTMLInputElement | null)[]>([])

  useEffect(() => {
    if (autoFocus) {
      const t = setTimeout(() => inputsRef.current[0]?.focus(), 100)
      return () => clearTimeout(t)
    }
  }, [autoFocus])

  const focusRing =
    variant === 'zaad'
      ? 'focus:ring-green-500/40 focus:border-green-500'
      : variant === 'edahab'
        ? 'focus:ring-orange-500/40 focus:border-orange-500'
        : 'focus:ring-primary/50 focus:border-primary'

  const update = (index: number, char: string) => {
    const arr = value.split('')
    while (arr.length < length) arr.push('')
    arr[index] = char
    onChange(arr.join('').replace(/\s/g, '').slice(0, length))
    if (char && index < length - 1) inputsRef.current[index + 1]?.focus()
  }

  const handleKeyDown = (index: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace') {
      e.preventDefault()
      const arr = value.split('')
      if (arr[index]) {
        arr[index] = ''
        onChange(arr.join(''))
      } else if (index > 0) {
        inputsRef.current[index - 1]?.focus()
        const prev = value.split('')
        prev[index - 1] = ''
        onChange(prev.join(''))
      }
    }
    if (e.key === 'ArrowLeft' && index > 0) inputsRef.current[index - 1]?.focus()
    if (e.key === 'ArrowRight' && index < length - 1) inputsRef.current[index + 1]?.focus()
  }

  const handlePaste = (e: ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault()
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, length)
    onChange(pasted)
    const focusIdx = Math.min(pasted.length, length - 1)
    inputsRef.current[focusIdx]?.focus()
  }

  return (
    <div className={cn('flex justify-center gap-2.5 sm:gap-3', error && 'animate-shake')}>
      {Array.from({ length }).map((_, i) => {
        const filled = !!value[i]

        return (
          <input
            key={i}
            ref={el => { inputsRef.current[i] = el }}
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={1}
            disabled={disabled}
            value={value[i] || ''}
            onChange={e => {
              const raw = e.target.value.replace(/\D/g, '').slice(-1)
              update(i, raw)
            }}
            onKeyDown={e => handleKeyDown(i, e)}
            onPaste={handlePaste}
            onFocus={e => e.target.select()}
            className={cn(
              'h-[3.75rem] w-[3rem] rounded-2xl border-2 text-center text-2xl font-bold transition-all sm:h-16 sm:w-[3.25rem]',
              'bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white',
              'focus:outline-none focus:ring-4',
              focusRing,
              masked && 'pin-mask',
              error ? 'border-red-400 bg-red-50/50' : filled ? 'border-gray-300 bg-white dark:border-gray-500' : 'border-gray-200 dark:border-gray-600',
              disabled && 'cursor-not-allowed opacity-50',
            )}
            aria-label={`Digit ${i + 1} of ${length}`}
          />
        )
      })}
    </div>
  )
}
