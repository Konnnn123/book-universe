import { useState, useEffect } from 'react'
import { bookRepository } from '@/db/repository'
import type { Book } from '@/types/book'

export function useBook(id: string | undefined) {
  const [book, setBook] = useState<Book | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  useEffect(() => {
    if (!id) {
      setLoading(false)
      return
    }

    bookRepository
      .getById(id)
      .then((result) => {
        setBook(result)
        setError(null)
      })
      .catch((err) => setError(err as Error))
      .finally(() => setLoading(false))
  }, [id])

  return { book, loading, error }
}
