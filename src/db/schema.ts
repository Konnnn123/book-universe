import {
  pgTable,
  text,
  integer,
  timestamp,
  jsonb,
  boolean,
} from 'drizzle-orm/pg-core'

export const books = pgTable('books', {
  id: text('id').primaryKey(),
  title: text('title').notNull(),
  subtitle: text('subtitle'),
  author: text('author'),
  publisher: text('publisher'),
  publishDate: text('publish_date'),
  isbn: text('isbn'),
  cover: text('cover'),
  language: text('language').default('zh'),
  pages: integer('pages'),
  description: text('description'),
  keywords: jsonb('keywords').$type<string[]>().default([]),
  readingStatus: text('reading_status').notNull().default('wishlist'),
  readingMediums: jsonb('reading_mediums').$type<string[]>().default([]),
  readingProgress: text('reading_progress'),
  whyRead: text('why_read'),
  addedAt: timestamp('added_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const similarBooks = pgTable('similar_books', {
  id: text('id').primaryKey(),
  bookId: text('book_id')
    .notNull()
    .references(() => books.id, { onDelete: 'cascade' }),
  similarTitle: text('similar_title').notNull(),
  similarAuthor: text('similar_author'),
  reason: text('reason'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const settings = pgTable('settings', {
  id: text('id').primaryKey().default('app-settings'),
  aiProvider: text('ai_provider').default('mock'),
  aiApiKey: text('ai_api_key'),
  aiModel: text('ai_model'),
  coverServiceEnabled: boolean('cover_service_enabled').default(true),
  language: text('language').default('zh'),
})
