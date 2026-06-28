import { cn } from '@/lib/utils'
import type { ReadingStatus } from '@/types/reading'
import { READING_STATUS_LABELS } from '@/types/reading'

const STATUS_STYLES: Record<ReadingStatus, string> = {
  wishlist: 'bg-blue-50 text-blue-700',
  reading: 'bg-amber-50 text-amber-700',
  finished: 'bg-green-50 text-green-700',
}

interface StatusBadgeProps {
  status: ReadingStatus
  className?: string
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium',
        STATUS_STYLES[status],
        className
      )}
    >
      {READING_STATUS_LABELS[status]}
    </span>
  )
}
