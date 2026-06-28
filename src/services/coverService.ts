import { aiCache } from '@/services/cacheService'

// ── Helpers ──────────────────────────────────────────────────

function forceHttps(url: string): string {
  return url.replace(/^http:\/\//i, 'https://')
}

/** Replace zoom=1 with nothing for higher-res thumbnail */
function upgradeThumbnail(url: string): string {
  return url
    .replace(/&zoom=\d+/g, '')
    .replace(/\?zoom=\d+&/, '?')
    .replace(/http:\/\//i, 'https://')
}

// ── Google Books API ────────────────────────────────────────

const GOOGLE_BOOKS_BASE = 'https://www.googleapis.com/books/v1/volumes'

interface GoogleVolumeInfo {
  imageLinks?: {
    thumbnail?: string
    smallThumbnail?: string
  }
}

interface GoogleBooksResponse {
  items?: Array<{
    volumeInfo: GoogleVolumeInfo
  }>
}

async function fetchCoverFromGoogleByISBN(isbn: string): Promise<string | null> {
  const clean = isbn.replace(/[-\s]/g, '')
  const cacheKey = `gbooks:isbn:${clean}`
  const cached = aiCache.get<string>(cacheKey)
  if (cached !== null) return cached

  try {
    const url = `${GOOGLE_BOOKS_BASE}?q=isbn:${encodeURIComponent(clean)}&maxResults=1`
    const res = await fetch(url)
    if (!res.ok) return null

    const data: GoogleBooksResponse = await res.json()
    const thumb = data.items?.[0]?.volumeInfo?.imageLinks?.thumbnail
    if (!thumb) return null

    const final = upgradeThumbnail(forceHttps(thumb))
    aiCache.set(cacheKey, final)
    return final
  } catch {
    return null
  }
}

async function fetchCoverFromGoogleByTitle(
  title: string,
  author?: string,
): Promise<string | null> {
  const cacheKey = `gbooks:title:${title}:${author ?? ''}`
  const cached = aiCache.get<string>(cacheKey)
  if (cached !== null) return cached

  try {
    let query = `intitle:${encodeURIComponent(title)}`
    if (author) query += `+inauthor:${encodeURIComponent(author)}`

    const url = `${GOOGLE_BOOKS_BASE}?q=${query}&maxResults=1`
    const res = await fetch(url)
    if (!res.ok) return null

    const data: GoogleBooksResponse = await res.json()
    const thumb = data.items?.[0]?.volumeInfo?.imageLinks?.thumbnail
    if (!thumb) return null

    const final = upgradeThumbnail(forceHttps(thumb))
    aiCache.set(cacheKey, final)
    return final
  } catch {
    return null
  }
}

// ── OpenLibrary (fallback) ──────────────────────────────────

async function fetchCoverFromOpenLibraryByISBN(isbn: string): Promise<string | null> {
  const cleanISBN = isbn.replace(/[-\s]/g, '')
  const cacheKey = `ol:isbn:${cleanISBN}`
  const cached = aiCache.get<string>(cacheKey)
  if (cached !== null) return cached

  try {
    const sizes = ['M', 'L']
    for (const size of sizes) {
      const url = `https://covers.openlibrary.org/b/isbn/${cleanISBN}-${size}.jpg`
      const res = await fetch(url, { method: 'HEAD' })
      if (res.ok) {
        aiCache.set(cacheKey, url)
        return url
      }
    }
    return null
  } catch {
    return null
  }
}

async function fetchCoverFromOpenLibraryByTitle(
  title: string,
  author?: string,
): Promise<string | null> {
  const cacheKey = `ol:title:${title}:${author ?? ''}`
  const cached = aiCache.get<string>(cacheKey)
  if (cached !== null) return cached

  try {
    const q = encodeURIComponent(`${title} ${author ?? ''}`.trim())
    const res = await fetch(`https://openlibrary.org/search.json?q=${q}&limit=1&fields=cover_i`)
    if (!res.ok) return null

    const data = await res.json()
    const coverId = data.docs?.[0]?.cover_i
    if (coverId) {
      const url = `https://covers.openlibrary.org/b/id/${coverId}-M.jpg`
      aiCache.set(cacheKey, url)
      return url
    }
    return null
  } catch {
    return null
  }
}

// ── Public API (Google → OpenLibrary fallback) ──────────────

/**
 * Fetch cover by ISBN. Tries Google Books first, falls back to OpenLibrary.
 */
export async function fetchCoverByISBN(isbn: string): Promise<string | null> {
  const google = await fetchCoverFromGoogleByISBN(isbn)
  if (google) return google
  return fetchCoverFromOpenLibraryByISBN(isbn)
}

/**
 * Fetch cover by title + optional author.
 * Tries Google Books first, falls back to OpenLibrary.
 */
export async function searchCoverByTitle(
  title: string,
  author?: string,
): Promise<string | null> {
  const google = await fetchCoverFromGoogleByTitle(title, author)
  if (google) return google
  return fetchCoverFromOpenLibraryByTitle(title, author)
}
