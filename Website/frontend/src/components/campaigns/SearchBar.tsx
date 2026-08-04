import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { MagnifyingGlassIcon } from '@heroicons/react/24/outline'
import Button from '@/components/ui/Button'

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
    <form onSubmit={handleSubmit} className={`flex gap-2 ${large ? 'max-w-2xl mx-auto' : 'w-full'}`}>
      <div className="relative flex-1">
        <MagnifyingGlassIcon className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
        <input
          type="search"
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder={t('nav.search')}
          className={`w-full rounded-xl border border-gray-200 bg-white pl-12 pr-4 dark:border-gray-700 dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-primary/50 ${
            large ? 'py-4 text-lg' : 'py-2.5'
          }`}
        />
      </div>
      <Button type="submit" size={large ? 'lg' : 'md'}>Search</Button>
    </form>
  )
}
