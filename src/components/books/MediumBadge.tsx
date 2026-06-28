import type { ReadingMedium } from '@/types/reading'

interface MediumBadgeProps {
  medium: ReadingMedium
}

export function MediumBadge({ medium }: MediumBadgeProps) {
  return (
    <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium bg-gray-100 text-text-secondary">
      {medium}
    </span>
  )
}
