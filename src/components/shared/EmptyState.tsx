import { type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Plus } from 'lucide-react'

interface EmptyStateProps {
  icon?: ReactNode
  title: string
  description?: string
  actionLabel?: string
  actionTo?: string
}

export function EmptyState({
  icon,
  title,
  description,
  actionLabel = '添加书籍',
  actionTo = '/add',
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      {icon && (
        <div className="text-text-tertiary mb-4">
          {icon}
        </div>
      )}
      <h2 className="text-[17px] font-semibold text-text-primary mb-1.5">
        {title}
      </h2>
      {description && (
        <p className="text-[14px] text-text-secondary max-w-xs mb-6">
          {description}
        </p>
      )}
      <Link
        to={actionTo}
        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-accent text-white text-[14px] font-semibold no-underline hover:bg-accent-hover transition-colors"
      >
        <Plus size={16} strokeWidth={2} />
        <span>{actionLabel}</span>
      </Link>
    </div>
  )
}
