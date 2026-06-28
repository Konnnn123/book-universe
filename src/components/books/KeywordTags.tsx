import { cn } from '@/lib/utils'

interface KeywordTagsProps {
  keywords: string[]
  onRemove?: (keyword: string) => void
  className?: string
}

export function KeywordTags({ keywords, onRemove, className }: KeywordTagsProps) {
  if (!keywords.length) return null

  return (
    <div className={cn('flex flex-wrap gap-1.5', className)}>
      {keywords.map((kw) => (
        <span
          key={kw}
          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-gray-100 text-text-secondary"
        >
          {kw}
          {onRemove && (
            <button
              onClick={() => onRemove(kw)}
              className="ml-0.5 text-text-tertiary hover:text-danger transition-colors"
              aria-label={`Remove ${kw}`}
            >
              ×
            </button>
          )}
        </span>
      ))}
    </div>
  )
}
