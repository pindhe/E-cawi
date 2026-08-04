import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { MagnifyingGlassIcon } from '@heroicons/react/24/outline'
import Button from '@/components/ui/Button'

interface SearchBarProps {
  large?: boolean
  defaultValue?: string
}

export default function SearchBar({ large = false, defaultValue = '' }: SearchBarProps) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [query, setQuery] = useState(defaultValue)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (query.trim()) navigate(`/search?q=${encodeURIComponent(query.trim())}`)
  }

  return (
    <form onSubmit={handleSubmit} className={`flex gap-2 ${large ? 'max-w-2xl mx-auto' : 'w-full'}`}>
      <div className="relative flex-1">
        <MagnifyingGlassIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        <input
          type="search"
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder={t('nav.search')}
          className={`w-full pl-12 pr-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-primary/50 ${
            large ? 'py-4 text-lg' : 'py-2.5'
          }`}
        />
      </div>
      <Button type="submit" size={large ? 'lg' : 'md'}>Search</Button>
    </form>
  )
}
