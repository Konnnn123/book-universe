export interface BookSearchResult {
  title: string
  subtitle: string | null
  author: string
  publisher: string | null
  publishDate: string | null
  isbn: string | null
  coverUrl: string | null
  language: string
  pages: number | null
  description: string
  keywords: string[]
}

export interface BookMetadata {
  description: string
  keywords: string[]
}

export interface SimilarBookResult {
  title: string
  author: string
  reason: string
}

export interface AIService {
  searchBook(query: string): Promise<BookSearchResult[]>
  generateMetadata(book: { title: string; author?: string }): Promise<BookMetadata>
  generateSimilarBooks(
    book: { title: string; author?: string },
    count?: number
  ): Promise<SimilarBookResult[]>
  isConfigured(): boolean
}
