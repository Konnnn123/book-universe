import type { ReadingStatus, ReadingMedium } from './reading'

export interface Book {
  id: string
  title: string
  subtitle: string | null
  author: string | null
  publisher: string | null
  publishDate: string | null
  isbn: string | null
  cover: string | null
  language: string
  pages: number | null
  description: string | null
  keywords: string[]
  readingStatus: ReadingStatus
  readingMediums: ReadingMedium[]
  readingProgress: string | null
  whyRead: string | null
  addedAt: Date
  updatedAt: Date
}

export type BookInsert = Omit<Book, 'id' | 'addedAt' | 'updatedAt'>

export type BookUpdate = Partial<Omit<Book, 'id' | 'addedAt' | 'updatedAt'>>

export interface SimilarBook {
  id: string
  bookId: string
  similarTitle: string
  similarAuthor: string | null
  reason: string | null
  createdAt: Date
}
