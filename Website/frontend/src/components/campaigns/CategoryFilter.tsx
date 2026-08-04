import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import type { Category } from '@/types'
import { getCategoryColor } from '@/lib/utils'

const categoryIcons: Record<string, string> = {
  medical: '🏥', education: '📚', emergency: '🚨', family: '👨‍👩‍👧',
  mosque: '🕌', business: '💼', orphan: '👶', community: '🤝',
}

interface CategoryFilterProps {
  categories: Category[]
  selected?: string
  onSelect?: (slug: string) => void
}

export default function CategoryFilter({ categories, selected, onSelect }: CategoryFilterProps) {
  const { i18n } = useTranslation()

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
      {categories.map(cat => (
        <Link
          key={cat.id}
          to={`/search?category=${cat.slug}`}
          onClick={() => onSelect?.(cat.slug)}
          className={`glass-card p-4 text-center hover:shadow-lg transition-all duration-300 hover:-translate-y-1 ${
            selected === cat.slug ? 'ring-2 ring-primary' : ''
          }`}
        >
          <span className="text-2xl block mb-2">{categoryIcons[cat.slug] || '📋'}</span>
          <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${getCategoryColor(cat.slug)}`}>
            {i18n.language === 'so' && cat.name_so ? cat.name_so : cat.name}
          </span>
        </Link>
      ))}
    </div>
  )
}
