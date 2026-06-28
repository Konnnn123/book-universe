import type { AIService, BookSearchResult, BookMetadata, SimilarBookResult } from './types'

export class ClaudeAIService implements AIService {
  private apiKey: string
  private model: string

  constructor(apiKey: string, model = 'claude-sonnet-4-20250514') {
    this.apiKey = apiKey
    this.model = model
  }

  isConfigured(): boolean {
    return this.apiKey.length > 0
  }

  async searchBook(query: string): Promise<BookSearchResult[]> {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': this.apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: this.model,
        max_tokens: 2048,
        system: `You are a book metadata search engine. Given a search query, return up to 5 matching books with verified metadata. Return ONLY a JSON array of book objects. Do not include any other text.`,
        messages: [
          {
            role: 'user',
            content: `Search query: "${query}"

For each result, provide:
- title: exact title
- subtitle: subtitle if exists, null otherwise
- author: primary author name
- publisher: publishing house name, null if uncertain
- publishDate: year or "YYYY-MM" format, null if uncertain
- isbn: ISBN-13 if known, null otherwise
- language: ISO 639-1 code ("zh", "en", "ja", etc.)
- pages: total page count, null if uncertain
- description: ONE concise sentence in the book's original language describing what the book is about. Be factual, not promotional.
- keywords: 3-8 thematic tags that classify the book (genre, themes, topics). Use the book's original language.
- coverUrl: URL to a cover image, null if not found

Rules:
- Return ONLY books that clearly match. If unsure, skip.
- Do not fabricate data. Use null for unknown fields.
- Prefer exact matches over partial matches.
- Return results in order of relevance.

Return a valid JSON array of objects matching this TypeScript type:
interface BookResult {
  title: string;
  subtitle: string | null;
  author: string;
  publisher: string | null;
  publishDate: string | null;
  isbn: string | null;
  coverUrl: string | null;
  language: string;
  pages: number | null;
  description: string;
  keywords: string[];
}`,
          },
        ],
      }),
    })

    if (!response.ok) {
      const errorText = await response.text()
      throw new Error(`Claude API error: ${response.status} ${errorText}`)
    }

    const data = await response.json()
    const content = data.content?.[0]?.text

    if (!content) {
      throw new Error('No content in Claude response')
    }

    try {
      // Try to extract JSON from the response
      const jsonMatch = content.match(/\[[\s\S]*\]/)
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]) as BookSearchResult[]
      }
      return JSON.parse(content) as BookSearchResult[]
    } catch {
      throw new Error('Failed to parse Claude response as JSON')
    }
  }

  async generateMetadata(book: {
    title: string
    author?: string
  }): Promise<BookMetadata> {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': this.apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: this.model,
        max_tokens: 512,
        system: 'You are a book cataloging assistant. Generate concise, factual metadata for books.',
        messages: [
          {
            role: 'user',
            content: `Generate metadata for the book "${book.title}"${book.author ? ` by ${book.author}` : ''}.

Return a JSON object with:
- description: ONE concise sentence describing the book. Be factual.
- keywords: 3-8 thematic tags.

Return ONLY the JSON object, no other text.`,
          },
        ],
      }),
    })

    if (!response.ok) {
      throw new Error(`Claude API error: ${response.status}`)
    }

    const data = await response.json()
    const content = data.content?.[0]?.text

    try {
      const jsonMatch = content.match(/\{[\s\S]*\}/)
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]) as BookMetadata
      }
      return JSON.parse(content) as BookMetadata
    } catch {
      return { description: `${book.title}`, keywords: [] }
    }
  }

  async generateSimilarBooks(
    book: { title: string; author?: string },
    count = 3
  ): Promise<SimilarBookResult[]> {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': this.apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: this.model,
        max_tokens: 1024,
        system: 'You are a book recommendation engine. Recommend genuinely similar books.',
        messages: [
          {
            role: 'user',
            content: `Recommend ${count} books similar to "${book.title}"${book.author ? ` by ${book.author}` : ''}.

Return a JSON array of objects with:
- title: book title
- author: author name
- reason: one sentence explaining why it's similar

Return ONLY the JSON array, no other text.`,
          },
        ],
      }),
    })

    if (!response.ok) {
      throw new Error(`Claude API error: ${response.status}`)
    }

    const data = await response.json()
    const content = data.content?.[0]?.text

    try {
      const jsonMatch = content.match(/\[[\s\S]*\]/)
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]) as SimilarBookResult[]
      }
      return JSON.parse(content) as SimilarBookResult[]
    } catch {
      return []
    }
  }
}
