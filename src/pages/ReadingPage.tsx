import { useState, useEffect } from 'react'
import { PageHeader } from '@/components/shared/PageHeader'
import { SelectableBookGrid } from '@/components/books/SelectableBookGrid'
import { BatchActionBar } from '@/components/shared/BatchActionBar'
import { useBatchSelect } from '@/hooks/useBatchSelect'
import { bookRepository } from '@/db/repository'
import type { Book } from '@/types/book'

export function ReadingPage() {
  const [books, setBooks] = useState<Book[]>([])
  const [loading, setLoading] = useState(true)
  const [selectionMode, setSelectionMode] = useState(false)
  const { selectedIds, toggle, selectAll, clearAll, batchSetStatus, hasSelection, count } =
    useBatchSelect(books)

  useEffect(() => {
    bookRepository.getByStatus('reading').then(setBooks).finally(() => setLoading(false))
  }, [])

  const handleBatch = async (status: Parameters<typeof batchSetStatus>[0]) => {
    await batchSetStatus(status)
    const refreshed = await bookRepository.getByStatus('reading')
    setBooks(refreshed)
    setSelectionMode(false)
    clearAll()
  }

  if (loading) {
    return (
      <div>
        <PageHeader title="正在阅读" subtitle="当前正在阅读的书籍" />
        <div className="grid gap-6" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))' }}>
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="space-y-3">
              <div className="aspect-[2/3] bg-gray-100 rounded-xl animate-pulse" />
              <div className="h-4 bg-gray-100 rounded animate-pulse w-3/4" />
              <div className="h-3 bg-gray-100 rounded animate-pulse w-1/2" />
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div>
      <PageHeader title="正在阅读" subtitle={`${books.length} 本书正在阅读中`} />
      <SelectableBookGrid
        books={books}
        selectedIds={selectedIds}
        selectionMode={selectionMode}
        onToggle={toggle}
        onSelectAll={selectAll}
        onClearAll={() => { clearAll(); setSelectionMode(false) }}
        onEnterSelectionMode={() => setSelectionMode(true)}
        emptyMessage="没有正在阅读的书籍"
        emptyDescription="添加书籍并标记为「正在阅读」，它们会出现在这里。"
      />
      {hasSelection && (
        <BatchActionBar count={count} onSetStatus={handleBatch} onClear={() => { clearAll(); setSelectionMode(false) }} />
      )}
    </div>
  )
}
