/**
 * Parse and format reading progress.
 * Supports free-form input: P135, Chapter 4, 42%, etc.
 */

export interface ParsedProgress {
  raw: string
  type: 'page' | 'chapter' | 'percent' | 'unknown'
  value: string
}

export function parseProgress(input: string | null): ParsedProgress | null {
  if (!input || input.trim() === '') return null

  const trimmed = input.trim()

  // Percentage: 42% or 42％
  const percentMatch = trimmed.match(/^(\d+(?:\.\d+)?)\s*[%％]$/)
  if (percentMatch) {
    return { raw: trimmed, type: 'percent', value: percentMatch[1] }
  }

  // Page: P135, p.135, Page 135, 第135页
  const pageMatch = trimmed.match(/^(?:[Pp]\.?\s*)?(\d+)\s*(?:页|ページ)?$/)
  if (pageMatch) {
    return { raw: trimmed, type: 'page', value: pageMatch[1] }
  }

  // Chapter: Chapter 4, Ch. 4, 第4章, etc.
  const chapterMatch = trimmed.match(/^(?:Chapter|Ch\.?|第)\s*(\d+)\s*(?:章)?$/i)
  if (chapterMatch) {
    return { raw: trimmed, type: 'chapter', value: chapterMatch[1] }
  }

  return { raw: trimmed, type: 'unknown', value: trimmed }
}

export function formatProgress(input: string | null): string {
  const parsed = parseProgress(input)
  if (!parsed) return ''

  switch (parsed.type) {
    case 'page':
      return `P${parsed.value}`
    case 'chapter':
      return `Chapter ${parsed.value}`
    case 'percent':
      return `${parsed.value}%`
    default:
      return parsed.value
  }
}

export function isProgressComplete(input: string | null): boolean {
  const parsed = parseProgress(input)
  if (!parsed) return false
  if (parsed.type === 'percent' && Number(parsed.value) >= 100) return true
  return false
}
