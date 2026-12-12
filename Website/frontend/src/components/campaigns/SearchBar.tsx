import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { MagnifyingGlassIcon } from '@heroicons/react/24/outline'
import Button from '@/components/ui/Button'
import { cn } from '@/lib/utils'

interface SearchBarProps {
  large?: boolean
  defaultValue?: string
  /** When true, updates ?q= in URL on submit without full navigation remount issues */
  syncUrl?: boolean
}

export default function SearchBar({ large = false, defaultValue = '', syncUrl = false }: SearchBarProps) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const [query, setQuery] = useState(defaultValue)

  useEffect(() => {
    setQuery(defaultValue)
  }, [defaultValue])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = query.trim()
    if (syncUrl) {
      const next = new URLSearchParams(params)
      if (trimmed) next.set('q', trimmed)
      else next.delete('q')
      next.delete('page')
      setParams(next)
      return
    }
    if (trimmed) navigate(`/search?q=${encodeURIComponent(trimmed)}`)
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={cn(
        'flex w-full gap-2',
        large ? 'mx-auto max-w-2xl flex-col sm:flex-row' : 'flex-col sm:flex-row',
      )}
    >
      <div className="relative min-w-0 flex-1">
        <MagnifyingGlassIcon className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400 sm:left-4" />
        <input
          type="search"
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder={t('nav.search')}
          className={cn(
            'w-full rounded-xl border border-slate-200 bg-white pr-4 pl-10 text-slate-950 shadow-sm placeholder:text-slate-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25 dark:border-slate-800 dark:bg-slate-900 dark:text-white sm:pl-12',
            large ? 'py-3 text-base sm:py-4 sm:text-lg' : 'py-2.5 text-sm sm:text-base',
          )}
        />
      </div>
      <Button type="submit" size={large ? 'lg' : 'md'} fullWidth className="sm:w-auto sm:min-w-[7rem] shrink-0">
        Search
      </Button>
    </form>
  )
}
