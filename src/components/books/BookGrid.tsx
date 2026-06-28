import { BookCard } from './BookCard'
import { EmptyState } from '@/components/shared/EmptyState'
import { BookOpen } from 'lucide-react'
import type { Book } from '@/types/book'

interface BookGridProps {
  books: Book[]
  emptyMessage?: string
  emptyDescription?: string
}

export function BookGrid({
  books,
  emptyMessage = '还没有书籍',
  emptyDescription = '添加你的第一本书，开始记录阅读。',
}: BookGridProps) {
  if (books.length === 0) {
    return (
      <EmptyState
        icon={<BookOpen size={32} strokeWidth={1.5} />}
        title={emptyMessage}
        description={emptyDescription}
      />
    )
  }

  return (
    <div className="grid gap-6" style={{
      gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))',
    }}>
      {books.map((book) => (
        <BookCard key={book.id} book={book} />
      ))}
    </div>
  )
}
