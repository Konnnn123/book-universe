import { useState, useEffect, useCallback } from 'react'
import { bookRepository } from '@/db/repository'
import type { Book, BookInsert, BookUpdate } from '@/types/book'
import type { ReadingStatus } from '@/types/reading'

export function useBooks(options?: {
  status?: ReadingStatus
  sort?: 'title' | 'author' | 'addedAt' | 'updatedAt'
  order?: 'asc' | 'desc'
  limit?: number
}) {
  const [books, setBooks] = useState<Book[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  const fetchBooks = useCallback(async () => {
    try {
      setLoading(true)
      const result = await bookRepository.getAll(options)
      setBooks(result)
      setError(null)
    } catch (err) {
      setError(err as Error)
    } finally {
      setLoading(false)
    }
  }, [options?.status, options?.sort, options?.order, options?.limit])

  useEffect(() => {
    fetchBooks()
  }, [fetchBooks])

  return { books, loading, error, refetch: fetchBooks }
}

export function useBooksByStatus(status: ReadingStatus, limit?: number) {
  const [books, setBooks] = useState<Book[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    bookRepository.getByStatus(status, limit).then(setBooks).finally(() => setLoading(false))
  }, [status, limit])

  return { books, loading }
}

export function useRecentlyAdded(limit = 6) {
  const [books, setBooks] = useState<Book[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    bookRepository.getRecentlyAdded(limit).then(setBooks).finally(() => setLoading(false))
  }, [limit])

  return { books, loading }
}

export function useRecentlyUpdated(limit = 6) {
  const [books, setBooks] = useState<Book[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    bookRepository.getRecentlyUpdated(limit).then(setBooks).finally(() => setLoading(false))
  }, [limit])

  return { books, loading }
}

export function useAddBook() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  const addBook = useCallback(async (data: BookInsert): Promise<Book | null> => {
    try {
      setLoading(true)
      setError(null)
      const book = await bookRepository.insert(data)
      return book
    } catch (err) {
      setError(err as Error)
      return null
    } finally {
      setLoading(false)
    }
  }, [])

  return { addBook, loading, error }
}

export function useUpdateBook() {
  const [loading, setLoading] = useState(false)

  const updateBook = useCallback(async (id: string, data: BookUpdate): Promise<Book | null> => {
    try {
      setLoading(true)
      return await bookRepository.update(id, data)
    } finally {
      setLoading(false)
    }
  }, [])

  return { updateBook, loading }
}

export function useDeleteBook() {
  const [loading, setLoading] = useState(false)

  const deleteBook = useCallback(async (id: string): Promise<void> => {
    try {
      setLoading(true)
      await bookRepository.delete(id)
    } finally {
      setLoading(false)
    }
  }, [])

  return { deleteBook, loading }
}
