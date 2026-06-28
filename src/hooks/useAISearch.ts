import { useState, useCallback, useRef } from 'react'
import { useSettings } from './useSettings'
import { createAIService } from '@/services/ai/factory'
import { aiCache } from '@/services/cacheService'
import type { BookSearchResult } from '@/services/ai/types'

export function useAISearch() {
  const { settings } = useSettings()
  const [results, setResults] = useState<BookSearchResult[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const abortRef = useRef<AbortController | null>(null)

  const search = useCallback(
    async (query: string) => {
      if (!query.trim()) {
        setResults([])
        setError(null)
        return
      }

      // Cancel previous request
      if (abortRef.current) {
        abortRef.current.abort()
      }
      const controller = new AbortController()
      abortRef.current = controller

      // Check cache
      const cacheKey = `${settings.aiProvider}:${query.trim()}`
      const cached = aiCache.get<BookSearchResult[]>(cacheKey)
      if (cached) {
        setResults(cached)
        setLoading(false)
        setError(null)
        return
      }

      try {
        setLoading(true)
        setError(null)
        const service = createAIService(
          settings.aiProvider,
          settings.aiApiKey,
          settings.aiModel
        )
        const data = await service.searchBook(query.trim())

        if (!controller.signal.aborted) {
          setResults(data)
          aiCache.set(cacheKey, data)
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          const message =
            err instanceof Error ? err.message : 'Search failed'
          setError(message)
          setResults([])
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    },
    [settings.aiProvider, settings.aiApiKey, settings.aiModel]
  )

  const clearResults = useCallback(() => {
    setResults([])
    setError(null)
  }, [])

  return { results, loading, error, search, clearResults }
}
