import type { ReactNode } from 'react'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

interface CardProps {
  children: ReactNode
  id?: string
  className?: string
  hover?: boolean
  padding?: 'none' | 'xs' | 'sm' | 'md' | 'lg'
  onClick?: () => void
}

const paddingMap = {
  none: '',
  xs: 'p-3',
  sm: 'p-4',
  md: 'p-5 md:p-6',
  lg: 'p-6 md:p-8',
}

export default function Card({
  children,
  id,
  className,
  hover = false,
  padding = 'md',
  onClick,
}: CardProps) {
  return (
    <motion.div
      id={id}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={cn(
        'glass-card rounded-[18px]',
        hover && 'glass-card-hover cursor-pointer',
        paddingMap[padding],
        className,
      )}
      onClick={onClick}
    >
      {children}
    </motion.div>
  )
}
