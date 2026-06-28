import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { BookOpen, CheckCircle, Shuffle } from 'lucide-react'
import { bookRepository } from '@/db/repository'
import { BookCard } from '@/components/books/BookCard'
import { BookCover } from '@/components/books/BookCover'
import { StatusBadge } from '@/components/books/StatusBadge'
import { EmptyState } from '@/components/shared/EmptyState'
import type { Book } from '@/types/book'

export function HomePage() {
  const [reading, setReading] = useState<Book[]>([])
  const [recentlyAdded, setRecentlyAdded] = useState<Book[]>([])
  const [recentlyCompleted, setRecentlyCompleted] = useState<Book[]>([])
  const [randomBook, setRandomBook] = useState<Book | null>(null)
  const [stats, setStats] = useState<{ total: number; reading: number; wishlist: number; finished: number } | null>(null)
  const [loading, setLoading] = useState(true)

  const loadData = async () => {
    const [r, added, completed, rand, st] = await Promise.all([
      bookRepository.getByStatus('reading', 8),
      bookRepository.getRecentlyAdded(6),
      bookRepository.getByStatus('finished', 6),
      bookRepository.getRandom(),
      bookRepository.getStats(),
    ])
    setReading(r)
    setRecentlyAdded(added)
    setRecentlyCompleted(completed)
    setRandomBook(rand)
    setStats({
      total: st.total,
      reading: st.reading,
      wishlist: st.wishlist,
      finished: st.finished,
    })
    setLoading(false)
  }

  useEffect(() => {
    loadData()
  }, [])

  const shuffleRandom = async () => {
    const rand = await bookRepository.getRandom()
    setRandomBook(rand)
  }

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto space-y-10">
        <SectionSkeleton />
        <SectionSkeleton />
        <SectionSkeleton />
      </div>
    )
  }

  const hasBooks = stats && stats.total > 0

  if (!hasBooks) {
    return (
      <div className="max-w-6xl mx-auto">
        <h1 className="text-[28px] font-bold text-text-primary tracking-tight mb-8">
          首页
        </h1>
        <EmptyState
          icon={<BookOpen size={32} strokeWidth={1.5} />}
          title="欢迎使用 Reading Universe"
          description="开始添加你的第一本书，记录你的阅读旅程。只需输入书名，AI 将自动补全信息。"
        />
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto space-y-12">
      <h1 className="text-[28px] font-bold text-text-primary tracking-tight">
        首页
      </h1>

      {/* Stats row */}
      <div className="grid grid-cols-4 gap-4">
        <StatCard icon={<BookOpen size={20} />} label="正在阅读" value={stats?.reading ?? 0} />
        <StatCard icon={<BookOpen size={20} />} label="想看" value={stats?.wishlist ?? 0} />
        <StatCard icon={<CheckCircle size={20} />} label="已完成" value={stats?.finished ?? 0} />
        <StatCard icon={<BookOpen size={20} />} label="总书籍" value={stats?.total ?? 0} />
      </div>

      {/* Continue Reading */}
      {reading.length > 0 && (
        <section>
          <SectionTitle title="继续阅读" linkTo="/reading" linkLabel={`查看全部 (${reading.length})`} />
          <HorizontalScroll>
            {reading.map((book) => (
              <div key={book.id} className="w-40 shrink-0">
                <BookCard book={book} />
              </div>
            ))}
          </HorizontalScroll>
        </section>
      )}

      {/* Recently Added */}
      {recentlyAdded.length > 0 && (
        <section>
          <SectionTitle title="最近添加" linkTo="/all" linkLabel="查看全部" />
          <Grid>
            {recentlyAdded.map((book) => (
              <BookCard key={book.id} book={book} />
            ))}
          </Grid>
        </section>
      )}

      {/* Recently Completed */}
      {recentlyCompleted.length > 0 && (
        <section>
          <SectionTitle title="最近完成" linkTo="/finished" linkLabel={`查看全部 (${stats?.finished ?? 0})`} />
          <Grid>
            {recentlyCompleted.map((book) => (
              <BookCard key={book.id} book={book} />
            ))}
          </Grid>
        </section>
      )}

      {/* Random Book */}
      {randomBook && (
        <section>
          <SectionTitle title="随机一本" />
          <div className="flex items-center gap-4 p-6 rounded-xl bg-bg-secondary">
            <BookCover title={randomBook.title} author={randomBook.author ?? undefined} className="w-24" />
            <div className="flex-1 min-w-0">
              <h3 className="text-[16px] font-semibold text-text-primary">{randomBook.title}</h3>
              {randomBook.author && (
                <p className="text-[13px] text-text-secondary mt-0.5">{randomBook.author}</p>
              )}
              <div className="flex items-center gap-2 mt-2">
                <StatusBadge status={randomBook.readingStatus} />
              </div>
            </div>
            <button
              onClick={shuffleRandom}
              className="flex items-center gap-2 px-4 py-2 rounded-lg border border-border text-[13px] font-medium text-text-secondary hover:bg-white transition-colors"
            >
              <Shuffle size={14} />
              换一本
            </button>
          </div>
        </section>
      )}
    </div>
  )
}

function SectionTitle({ title, linkTo, linkLabel }: { title: string; linkTo?: string; linkLabel?: string }) {
  return (
    <div className="flex items-baseline justify-between mb-4">
      <h2 className="text-[17px] font-semibold text-text-primary">{title}</h2>
      {linkTo && linkLabel && (
        <Link
          to={linkTo}
          className="text-[13px] text-accent font-medium no-underline hover:underline"
        >
          {linkLabel}
        </Link>
      )}
    </div>
  )
}

function Grid({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid gap-6" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))' }}>
      {children}
    </div>
  )
}

function HorizontalScroll({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex gap-4 overflow-x-auto pb-2 -mx-2 px-2">
      {children}
    </div>
  )
}

function StatCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: number }) {
  return (
    <div className="flex items-center gap-3 p-4 rounded-xl bg-bg-secondary">
      <div className="text-text-tertiary">{icon}</div>
      <div>
        <p className="text-[20px] font-bold text-text-primary tabular-nums">{value}</p>
        <p className="text-[11px] text-text-tertiary">{label}</p>
      </div>
    </div>
  )
}

function SectionSkeleton() {
  return (
    <section className="space-y-4">
      <div className="h-5 bg-bg-secondary rounded w-24 animate-pulse" />
      <div className="flex gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="w-40 space-y-3">
            <div className="w-24 h-36 bg-bg-secondary rounded-md animate-pulse" />
            <div className="h-4 bg-bg-secondary rounded animate-pulse w-3/4" />
            <div className="h-3 bg-bg-secondary rounded animate-pulse w-1/2" />
          </div>
        ))}
      </div>
    </section>
  )
}
