import { useState, useCallback } from 'react'
import { bookRepository } from '@/db/repository'
import { useAppDispatch } from '@/store/AppContext'
import type { Book } from '@/types/book'
import type { ReadingStatus } from '@/types/reading'

export function useBatchSelect(books: Book[]) {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const dispatch = useAppDispatch()

  const toggle = useCallback((id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }, [])

  const selectAll = useCallback(() => {
    setSelectedIds(new Set(books.map((b) => b.id)))
  }, [books])

  const clearAll = useCallback(() => {
    setSelectedIds(new Set())
  }, [])

  const batchSetStatus = useCallback(
    async (status: ReadingStatus) => {
      const ids = [...selectedIds]
      for (const id of ids) {
        const book = books.find((b) => b.id === id)
        if (!book) continue

        const updates: { readingStatus: ReadingStatus; readingProgress?: string | null } = {
          readingStatus: status,
        }
        if (status === 'reading') {
          // 移回"在读"：如果没进度默认10%，如果100%则重置为0（否则 BookCard 仍会显示为已完成）
          if (!book.readingProgress) {
            updates.readingProgress = '10%'
          } else {
            const pct = parseInt(book.readingProgress, 10)
            if (!isNaN(pct) && pct >= 100) {
              updates.readingProgress = '0%'
            }
          }
        }
        await bookRepository.update(id, updates)
      }
      setSelectedIds(new Set())
      dispatch({ type: 'REFRESH' })
    },
    [selectedIds, books, dispatch],
  )

  return {
    selectedIds,
    toggle,
    selectAll,
    clearAll,
    batchSetStatus,
    hasSelection: selectedIds.size > 0,
    count: selectedIds.size,
  }
}
