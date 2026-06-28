import { useState, useCallback } from 'react'
import { bookRepository } from '@/db/repository'
import type { Book } from '@/types/book'

export function useSearch() {
  const [results, setResults] = useState<Book[]>([])
  const [loading, setLoading] = useState(false)
  const [query, setQuery] = useState('')

  const search = useCallback(async (q: string) => {
    setQuery(q)
    if (!q.trim()) {
      setResults([])
      return
    }

    try {
      setLoading(true)
      const found = await bookRepository.search(q.trim())
      setResults(found)
    } finally {
      setLoading(false)
    }
  }, [])

  const clearSearch = useCallback(() => {
    setQuery('')
    setResults([])
  }, [])

  return { results, loading, query, search, clearSearch }
}
