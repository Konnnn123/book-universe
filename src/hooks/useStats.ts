import { useState, useEffect } from 'react'
import { bookRepository } from '@/db/repository'

export interface BookStats {
  total: number
  reading: number
  wishlist: number
  finished: number
  languages: { language: string; count: number }[]
  mediums: Record<string, number>
}

export function useStats() {
  const [stats, setStats] = useState<BookStats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    bookRepository
      .getStats()
      .then((result) => {
        setStats({
          ...result,
          languages: result.languages.map((l) => ({
            language: l.language ?? 'unknown',
            count: l.count,
          })),
        })
      })
      .finally(() => setLoading(false))
  }, [])

  return { stats, loading }
}
