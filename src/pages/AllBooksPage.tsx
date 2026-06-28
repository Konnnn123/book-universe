import { useState, useEffect } from 'react'
import { PageHeader } from '@/components/shared/PageHeader'
import { SelectableBookGrid } from '@/components/books/SelectableBookGrid'
import { BatchActionBar } from '@/components/shared/BatchActionBar'
import { useBatchSelect } from '@/hooks/useBatchSelect'
import { bookRepository } from '@/db/repository'
import type { Book } from '@/types/book'

export function AllBooksPage() {
  const [books, setBooks] = useState<Book[]>([])
  const [loading, setLoading] = useState(true)
  const [sort, setSort] = useState<'updatedAt' | 'title' | 'author'>('updatedAt')
  const [selectionMode, setSelectionMode] = useState(false)
  const { selectedIds, toggle, selectAll, clearAll, batchSetStatus, hasSelection, count } =
    useBatchSelect(books)

  useEffect(() => {
    bookRepository.getAll({ sort, order: 'desc' }).then(setBooks).finally(() => setLoading(false))
  }, [sort])

  const handleBatch = async (status: Parameters<typeof batchSetStatus>[0]) => {
    await batchSetStatus(status)
    const refreshed = await bookRepository.getAll({ sort, order: 'desc' })
    setBooks(refreshed)
    setSelectionMode(false)
    clearAll()
  }

  if (loading) {
    return (
      <div>
        <PageHeader title="全部书籍" subtitle="你的所有藏书" />
        <div className="grid gap-6" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))' }}>
          {Array.from({ length: 8 }).map((_, i) => (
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
      <PageHeader
        title="全部书籍"
        subtitle={`共 ${books.length} 本书`}
        action={
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as typeof sort)}
            style={{
              fontSize: 13,
              border: '1px solid #E5E7EB',
              borderRadius: 10,
              padding: '6px 12px',
              backgroundColor: '#FFFFFF',
              color: '#6B7280',
              cursor: 'pointer',
            }}
          >
            <option value="updatedAt">最近更新</option>
            <option value="title">按标题</option>
            <option value="author">按作者</option>
          </select>
        }
      />
      <SelectableBookGrid
        books={books}
        selectedIds={selectedIds}
        selectionMode={selectionMode}
        onToggle={toggle}
        onSelectAll={selectAll}
        onClearAll={() => { clearAll(); setSelectionMode(false) }}
        onEnterSelectionMode={() => setSelectionMode(true)}
        emptyMessage="书库是空的"
        emptyDescription="开始添加你的第一本书吧。"
      />
      {hasSelection && (
        <BatchActionBar count={count} onSetStatus={handleBatch} onClear={() => { clearAll(); setSelectionMode(false) }} />
      )}
    </div>
  )
}
