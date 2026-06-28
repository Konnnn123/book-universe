import { Link } from 'react-router-dom'
import { Check } from 'lucide-react'
import { BookCover } from './BookCover'
import { parseProgress } from '@/lib/readingProgress'
import type { Book } from '@/types/book'

interface BookCardProps {
  book: Book
}

function extractPercent(progress: string | null): number {
  if (!progress) return 0
  const parsed = parseProgress(progress)
  if (!parsed) return 0
  if (parsed.type === 'percent') return Math.min(100, Math.max(0, Number(parsed.value)))
  // For page/chapter progress, we can't know the total — treat as 0 (no bar shown)
  return 0
}

export function BookCard({ book }: BookCardProps) {
  const percent = extractPercent(book.readingProgress)
  // 进度 100% 自动视为已完成
  const effectiveStatus = book.readingStatus === 'reading' && percent >= 100 ? 'finished' : book.readingStatus
  const isReading = effectiveStatus === 'reading'
  const isFinished = effectiveStatus === 'finished'

  return (
    <Link
      to={`/books/${book.id}`}
      className="group block no-underline"
    >
      {/* Cover */}
      <div className="relative mb-3">
        <BookCover title={book.title} author={book.author ?? undefined} />

        {/* Hover overlay (only on non-touch to keep it clean) */}
        <div className="absolute inset-0 rounded-xl bg-black/0 group-hover:bg-black/5 transition-all duration-300 pointer-events-none" />
      </div>

      {/* Info */}
      <div className="space-y-1.5">
        {/* Title */}
        <h3 className="text-[14px] font-semibold text-text-primary leading-snug line-clamp-2 group-hover:text-accent transition-colors">
          {book.title}
        </h3>

        {/* Author */}
        {book.author ? (
          <p className="text-[12px] text-gray-500 truncate">{book.author}</p>
        ) : (
          <div className="h-[18px]" />
        )}

        {/* Status indicator */}
        <div className="pt-1">
          {isReading && percent > 0 ? (
            /* Progress bar */
            <div className="flex items-center gap-2">
              <div className="flex-1 h-[4px] rounded-full bg-gray-100 overflow-hidden">
                <div
                  className="h-full rounded-full bg-accent transition-all duration-500"
                  style={{ width: `${percent}%` }}
                />
              </div>
              <span className="text-[11px] font-medium text-text-tertiary tabular-nums shrink-0">
                {percent}%
              </span>
            </div>
          ) : isReading ? (
            /* Reading but no percentage (e.g., P135) */
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-text-tertiary">
              <span className="w-1.5 h-1.5 rounded-full bg-accent" />
              {book.readingProgress || '在读'}
            </span>
          ) : isFinished ? (
            /* Finished: green check badge */
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-green-50 text-[11px] font-medium text-green-600">
              <Check size={11} strokeWidth={2.5} />
              已读完
            </span>
          ) : (
            /* Wishlist: subtle gray badge */
            <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-gray-100 text-[11px] font-medium text-gray-500">
              想看
            </span>
          )}
        </div>
      </div>
    </Link>
  )
}
