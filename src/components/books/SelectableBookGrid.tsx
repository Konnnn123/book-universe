import { Square, SquareCheck, CheckCheck } from 'lucide-react'
import { BookCard } from './BookCard'
import { EmptyState } from '@/components/shared/EmptyState'
import type { Book } from '@/types/book'

interface SelectableBookGridProps {
  books: Book[]
  selectedIds: Set<string>
  selectionMode: boolean
  onToggle: (id: string) => void
  onSelectAll: () => void
  onClearAll: () => void
  emptyMessage: string
  emptyDescription: string
  onEnterSelectionMode?: () => void
}

export function SelectableBookGrid({
  books,
  selectedIds,
  selectionMode,
  onToggle,
  onSelectAll,
  onClearAll,
  emptyMessage,
  emptyDescription,
  onEnterSelectionMode,
}: SelectableBookGridProps) {
  if (books.length === 0) {
    return (
      <EmptyState
        icon={<Square size={32} strokeWidth={1.5} />}
        title={emptyMessage}
        description={emptyDescription}
      />
    )
  }

  const allSelected = selectedIds.size === books.length

  return (
    <div>
      {/* Toolbar */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
        {selectionMode ? (
          <>
            <button
              onClick={allSelected ? onClearAll : onSelectAll}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '6px 12px',
                borderRadius: 10,
                border: '1px solid #E5E7EB',
                backgroundColor: '#FFFFFF',
                color: '#6B7280',
                fontSize: 13,
                fontWeight: 500,
                cursor: 'pointer',
              }}
            >
              {allSelected ? <SquareCheck size={15} /> : <Square size={15} />}
              {allSelected ? '取消全选' : '全选'}
            </button>
            <span style={{ fontSize: 13, color: '#9CA3AF' }}>
              {selectedIds.size > 0 ? `已选 ${selectedIds.size} / ${books.length}` : `${books.length} 本`}
            </span>
            <button
              onClick={onClearAll}
              style={{
                marginLeft: 'auto',
                padding: '6px 12px',
                borderRadius: 10,
                border: '1px solid #E5E7EB',
                backgroundColor: '#FFFFFF',
                color: '#9CA3AF',
                fontSize: 13,
                cursor: 'pointer',
              }}
            >
              取消
            </button>
          </>
        ) : (
          <>
            <span style={{ fontSize: 13, color: '#9CA3AF' }}>{books.length} 本</span>
            <button
              onClick={onEnterSelectionMode}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '6px 12px',
                borderRadius: 10,
                border: '1px solid #E5E7EB',
                backgroundColor: '#FFFFFF',
                color: '#6B7280',
                fontSize: 13,
                fontWeight: 500,
                cursor: 'pointer',
              }}
            >
              <CheckCheck size={15} />
              选择
            </button>
          </>
        )}
      </div>

      {/* Grid */}
      <div className="grid gap-6" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))' }}>
        {books.map((book) => (
          <div key={book.id} style={{ position: 'relative' }}>
            {selectionMode && (
              <button
                onClick={(e) => {
                  e.preventDefault()
                  onToggle(book.id)
                }}
                style={{
                  position: 'absolute',
                  top: 8,
                  left: 8,
                  zIndex: 10,
                  width: 24,
                  height: 24,
                  borderRadius: 8,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: selectedIds.has(book.id) ? '#111827' : 'rgba(255,255,255,0.85)',
                  border: selectedIds.has(book.id) ? 'none' : '1px solid rgba(0,0,0,0.1)',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
                  cursor: 'pointer',
                  transition: 'all 0.15s',
                }}
              >
                {selectedIds.has(book.id) ? (
                  <SquareCheck size={14} color="#FFFFFF" />
                ) : (
                  <Square size={14} color="#9CA3AF" />
                )}
              </button>
            )}
            <BookCard book={book} />
          </div>
        ))}
      </div>
    </div>
  )
}
