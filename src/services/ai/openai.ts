import type { AIService, BookSearchResult, BookMetadata, SimilarBookResult } from './types'

/**
 * OpenAI-compatible service.
 * Works with OpenAI, DeepSeek, and any other provider that implements
 * the /v1/chat/completions endpoint.
 */
export class OpenAICompatibleService implements AIService {
  private apiKey: string
  private model: string
  private baseUrl: string

  constructor(
    apiKey: string,
    model = 'gpt-4o',
    baseUrl = 'https://api.openai.com/v1'
  ) {
    this.apiKey = apiKey
    this.model = model
    this.baseUrl = baseUrl.replace(/\/$/, '')
  }

  isConfigured(): boolean {
    return this.apiKey.length > 0
  }

  async searchBook(query: string): Promise<BookSearchResult[]> {
    const response = await fetch(`${this.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model: this.model,
        max_tokens: 2048,
        response_format: { type: 'json_object' },
        messages: [
          {
            role: 'system',
            content: `You are a book metadata search engine. Given a search query, return up to 5 matching books with verified metadata. Return ONLY a JSON object with a "results" array.`,
          },
          {
            role: 'user',
            content: `Search query: "${query}"

For each result, include these fields:
- title, subtitle (null if none), author, publisher (null if uncertain), publishDate (null if uncertain), isbn (null if unknown), coverUrl (null if not found), language (ISO 639-1), pages (null if uncertain), description (ONE concise sentence), keywords (3-8 thematic tags)

Only return books that clearly match. Do not fabricate data.

Return format: { "results": [...] }`,
          },
        ],
      }),
    })

    if (!response.ok) {
      const errorText = await response.text()
      throw new Error(`API error (${response.status}): ${errorText}`)
    }

    const data = await response.json()
    const content = data.choices?.[0]?.message?.content

    if (!content) {
      throw new Error('No content in API response')
    }

    try {
      const parsed = JSON.parse(content)
      return (parsed.results || parsed) as BookSearchResult[]
    } catch {
      throw new Error('Failed to parse API response as JSON')
    }
  }

  async generateMetadata(book: {
    title: string
    author?: string
  }): Promise<BookMetadata> {
    const response = await fetch(`${this.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model: this.model,
        max_tokens: 512,
        response_format: { type: 'json_object' },
        messages: [
          {
            role: 'system',
            content:
              'Generate concise, factual book metadata. Return a JSON object with "description" (one sentence) and "keywords" (3-8 tags).',
          },
          {
            role: 'user',
            content: `Book: "${book.title}"${book.author ? ` by ${book.author}` : ''}`,
          },
        ],
      }),
    })

    if (!response.ok) {
      throw new Error(`API error (${response.status})`)
    }

    const data = await response.json()
    const content = data.choices?.[0]?.message?.content
    return JSON.parse(content) as BookMetadata
  }

  async generateSimilarBooks(
    book: { title: string; author?: string },
    count = 3
  ): Promise<SimilarBookResult[]> {
    const response = await fetch(`${this.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model: this.model,
        max_tokens: 1024,
        response_format: { type: 'json_object' },
        messages: [
          {
            role: 'system',
            content:
              'Recommend genuinely similar books. Return a JSON object with a "recommendations" array. Each item has title, author, reason.',
          },
          {
            role: 'user',
            content: `Find ${count} books similar to "${book.title}"${book.author ? ` by ${book.author}` : ''}`,
          },
        ],
      }),
    })

    if (!response.ok) {
      throw new Error(`API error (${response.status})`)
    }

    const data = await response.json()
    const content = data.choices?.[0]?.message?.content
    const parsed = JSON.parse(content)
    return parsed.recommendations || parsed.results || []
  }
}
