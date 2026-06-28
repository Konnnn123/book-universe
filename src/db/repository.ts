import { eq, ilike, or, desc, and, sql } from 'drizzle-orm'
import { getDb, schema } from './index'
import { generateId } from '@/lib/id'
import type { Book, BookInsert, BookUpdate } from '@/types/book'
import type { ReadingStatus } from '@/types/reading'

const { books: booksTable } = schema

export const bookRepository = {
  async insert(data: BookInsert): Promise<Book> {
    const db = await getDb()
    const id = generateId()
    const now = new Date()

    await db.insert(booksTable).values({
      id,
      title: data.title,
      subtitle: data.subtitle ?? null,
      author: data.author ?? null,
      publisher: data.publisher ?? null,
      publishDate: data.publishDate ?? null,
      isbn: data.isbn ?? null,
      cover: data.cover ?? null,
      language: data.language,
      pages: data.pages ?? null,
      description: data.description ?? null,
      keywords: data.keywords,
      readingStatus: data.readingStatus,
      readingMediums: data.readingMediums,
      readingProgress: data.readingProgress ?? null,
      whyRead: data.whyRead ?? null,
      addedAt: now,
      updatedAt: now,
    })

    return { ...data, id, addedAt: now, updatedAt: now }
  },

  async getById(id: string): Promise<Book | null> {
    const db = await getDb()
    const result = await db
      .select()
      .from(booksTable)
      .where(eq(booksTable.id, id))
      .limit(1)
    return result[0] as Book | null
  },

  async getAll(options?: {
    status?: ReadingStatus
    sort?: 'title' | 'author' | 'addedAt' | 'updatedAt'
    order?: 'asc' | 'desc'
    limit?: number
    offset?: number
  }): Promise<Book[]> {
    const db = await getDb()
    const conditions = []

    if (options?.status) {
      conditions.push(eq(booksTable.readingStatus, options.status))
    }

    const orderBy = (() => {
      const col = options?.sort === 'title'
        ? booksTable.title
        : options?.sort === 'author'
        ? booksTable.author
        : booksTable.updatedAt
      return options?.order === 'asc' ? col : desc(col)
    })()

    const query = db
      .select()
      .from(booksTable)
      .where(and(...conditions))
      .orderBy(orderBy)
      .limit(options?.limit ?? 9999)
      .offset(options?.offset ?? 0)

    const result = await query
    return result as Book[]
  },

  async getByStatus(
    status: ReadingStatus,
    limit?: number
  ): Promise<Book[]> {
    return this.getAll({ status, sort: 'updatedAt', order: 'desc', limit })
  },

  async getRecentlyAdded(limit = 6): Promise<Book[]> {
    return this.getAll({ sort: 'addedAt', order: 'desc', limit })
  },

  async getRecentlyUpdated(limit = 6): Promise<Book[]> {
    return this.getAll({ sort: 'updatedAt', order: 'desc', limit })
  },

  async findByTitleAndAuthor(title: string, author: string): Promise<Book | null> {
    const db = await getDb()
    const conditions = [eq(booksTable.title, title)]

    // If author is provided, match it; otherwise match books with null/empty author
    if (author) {
      conditions.push(eq(booksTable.author, author))
    }

    const result = await db
      .select()
      .from(booksTable)
      .where(and(...conditions))
      .limit(1)
    return result[0] as Book | null
  },

  async search(query: string): Promise<Book[]> {
    const db = await getDb()
    const pattern = `%${query}%`

    const result = await db
      .select()
      .from(booksTable)
      .where(
        or(
          ilike(booksTable.title, pattern),
          ilike(booksTable.author, pattern),
          ilike(booksTable.subtitle, pattern),
          sql`${booksTable.keywords}::text ILIKE ${pattern}`
        )
      )
      .orderBy(desc(booksTable.updatedAt))
      .limit(20)

    return result as Book[]
  },

  async update(id: string, data: BookUpdate): Promise<Book | null> {
    const db = await getDb()
    const now = new Date()

    // Auto-finish: if progress is 100%, force status to finished
    const updates = { ...data }
    if (data.readingProgress) {
      const pct = parseInt(data.readingProgress, 10)
      if (!isNaN(pct) && pct >= 100) {
        updates.readingStatus = 'finished'
      }
    }

    await db
      .update(booksTable)
      .set({ ...updates, updatedAt: now })
      .where(eq(booksTable.id, id))

    return this.getById(id)
  },

  /** One-time fix: books with 100% progress but still marked as reading */
  async autoFixFinished(): Promise<void> {
    const db = await getDb()
    await db
      .update(booksTable)
      .set({ readingStatus: 'finished', updatedAt: new Date() })
      .where(
        and(
          eq(booksTable.readingStatus, 'reading'),
          sql`${booksTable.readingProgress} ~ '^100\\s*[%％]?$'`,
        )
      )
  },

  /** One-time fix: Japanese books misclassified as Chinese */
  async autoFixJapaneseLanguage(): Promise<void> {
    const db = await getDb()
    // Match titles containing hiragana (ぁ-ゟ) or katakana (ァ-ヿ) characters
    await db
      .update(booksTable)
      .set({ language: 'ja', updatedAt: new Date() })
      .where(
        and(
          eq(booksTable.language, 'zh'),
          sql`${booksTable.title} ~ '[\\u3040-\\u309F\\u30A0-\\u30FF]'`,
        )
      )
  },

  async updateStatus(id: string, status: ReadingStatus): Promise<Book | null> {
    return this.update(id, { readingStatus: status })
  },

  async delete(id: string): Promise<void> {
    const db = await getDb()
    await db.delete(booksTable).where(eq(booksTable.id, id))
  },

  async count(): Promise<number> {
    const db = await getDb()
    const result = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(booksTable)
    return result[0]?.count ?? 0
  },

  async countByStatus(status: ReadingStatus): Promise<number> {
    const db = await getDb()
    const result = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(booksTable)
      .where(eq(booksTable.readingStatus, status))
    return result[0]?.count ?? 0
  },

  async getRandom(): Promise<Book | null> {
    const db = await getDb()
    const result = await db
      .select()
      .from(booksTable)
      .orderBy(sql`RANDOM()`)
      .limit(1)
    return result[0] as Book | null
  },

  async getStats() {
    const db = await getDb()
    const total = await this.count()
    const reading = await this.countByStatus('reading')
    const wishlist = await this.countByStatus('wishlist')
    const finished = await this.countByStatus('finished')

    // Count by language
    const langResult = await db
      .select({
        language: booksTable.language,
        count: sql<number>`count(*)::int`,
      })
      .from(booksTable)
      .groupBy(booksTable.language)

    // Count by medium (from jsonb array)
    const mediumResult = await db
      .select({
        readingMediums: booksTable.readingMediums,
      })
      .from(booksTable)

    const mediumCounts: Record<string, number> = {}
    for (const row of mediumResult) {
      const mediums = row.readingMediums as string[]
      if (Array.isArray(mediums)) {
        for (const m of mediums) {
          mediumCounts[m] = (mediumCounts[m] ?? 0) + 1
        }
      }
    }

    return {
      total,
      reading,
      wishlist,
      finished,
      languages: langResult,
      mediums: mediumCounts,
    }
  },
}
