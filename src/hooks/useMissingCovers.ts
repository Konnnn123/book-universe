import { useEffect, useRef } from 'react'
import { bookRepository } from '@/db/repository'
import { fetchCoverByISBN, searchCoverByTitle } from '@/services/coverService'
import type { Book } from '@/types/book'

/**
 * Background hook: quietly fetches missing covers for books that don't have one.
 * Rate-limited to ~1 request per second to be polite to OpenLibrary.
 */
export function useMissingCovers(books: Book[]) {
  const pendingRef = useRef<Set<string>>(new Set())
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    // Collect books missing covers
    const missing = books.filter((b) => !b.cover)

    // Dedupe — don't re-fetch a book we already queued
    const newMissing = missing.filter((b) => !pendingRef.current.has(b.id))
    if (newMissing.length === 0) return

    // Mark as queued
    for (const b of newMissing) {
      pendingRef.current.add(b.id)
    }

    // Process with 1200ms delay between each to respect OpenLibrary rate limits
    let index = 0

    function processNext() {
      if (index >= newMissing.length) return

      const book = newMissing[index]
      index++

      timerRef.current = setTimeout(async () => {
        try {
          let coverUrl: string | null = null

          // Try ISBN first (most reliable)
          if (book.isbn) {
            coverUrl = await fetchCoverByISBN(book.isbn)
          }

          // Fallback: title + author search
          if (!coverUrl) {
            coverUrl = await searchCoverByTitle(book.title, book.author ?? undefined)
          }

          // Update DB if found
          if (coverUrl) {
            await bookRepository.update(book.id, { cover: coverUrl })
          }
        } catch {
          // Silent failure — placeholder stays
        }

        processNext()
      }, 1200)
    }

    processNext()

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [books])
}
