import { useState, useEffect } from 'react'
import { getDb } from '@/db'

export function DebugPage() {
  const [data, setData] = useState<Record<string, unknown>>({})
  const [ready, setReady] = useState(false)

  useEffect(() => {
    async function load() {
      const db = await getDb()

      const total = await db.execute('SELECT COUNT(*) as c FROM books')
      const byStatus = await db.execute(
        'SELECT reading_status, COUNT(*) as c FROM books GROUP BY reading_status ORDER BY reading_status',
      )
      const byLang = await db.execute(
        'SELECT language, COUNT(*) as c FROM books GROUP BY language ORDER BY c DESC',
      )
      const dups = await db.execute(
        'SELECT title, COUNT(*) as n FROM books GROUP BY title HAVING COUNT(*) > 1 ORDER BY n DESC',
      )
      const noPub = await db.execute(
        "SELECT COUNT(*) as c FROM books WHERE publisher IS NULL OR publisher = ''",
      )
      const withPub = await db.execute(
        "SELECT COUNT(*) as c FROM books WHERE publisher IS NOT NULL AND publisher != ''",
      )
      const recent = await db.execute(
        'SELECT title, author, reading_status, publisher FROM books ORDER BY added_at DESC LIMIT 20',
      )

      setData({
        total: total.rows[0].c,
        byStatus: byStatus.rows,
        byLang: byLang.rows,
        dupCount: dups.rows.length,
        dups: dups.rows.slice(0, 30),
        noPub: noPub.rows[0].c,
        withPub: withPub.rows[0].c,
        recent: recent.rows,
      })
      setReady(true)
    }
    load()
  }, [])

  if (!ready) return <div style={{ padding: 32 }}>查询中...</div>

  const d = data as Record<string, unknown>

  return (
    <div style={{ padding: 32, maxWidth: 900, fontFamily: 'monospace', fontSize: 13, lineHeight: 1.6 }}>
      <h2 style={{ marginBottom: 20 }}>Debug</h2>

      <h3>总量：{String(d.total)}</h3>

      <h3>状态分布</h3>
      {(d.byStatus as Array<{ reading_status: string; c: number }>).map((r) => (
        <div key={r.reading_status}>{r.reading_status}: {r.c}</div>
      ))}

      <h3>语言分布</h3>
      {(d.byLang as Array<{ language: string; c: number }>).map((r) => (
        <div key={r.language}>{r.language}: {r.c}</div>
      ))}

      <h3>有出版社: {String(d.withPub)} / 无出版社: {String(d.noPub)}</h3>

      <h3>重复标题：{String(d.dupCount)} 组</h3>
      {(d.dups as Array<{ title: string; n: number }>).map((r, i) => (
        <div key={i}>[{r.n}x] {r.title?.substring(0, 80)}</div>
      ))}

      <h3>最近添加 20 本</h3>
      {(d.recent as Array<{ title: string; author: string; reading_status: string; publisher: string }>).map(
        (r, i) => (
          <div key={i}>
            {r.reading_status} | {r.title?.substring(0, 50)} | {r.author || '?'} | {r.publisher || '无出版社'}
          </div>
        ),
      )}
    </div>
  )
}
