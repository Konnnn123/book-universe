import { formatProgress } from '@/lib/readingProgress'
import { cn } from '@/lib/utils'

interface ProgressDisplayProps {
  progress: string | null
  className?: string
}

export function ProgressDisplay({ progress, className }: ProgressDisplayProps) {
  const formatted = formatProgress(progress)

  if (!formatted) {
    return null
  }

  return (
    <span
      className={cn(
        'inline-flex items-center text-[12px] font-medium text-text-secondary',
        className
      )}
    >
      <span className="inline-block w-1.5 h-1.5 rounded-full bg-accent mr-1.5" />
      {formatted}
    </span>
  )
}
