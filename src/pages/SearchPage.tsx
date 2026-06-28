import { useState, useEffect, useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, X, SlidersHorizontal } from 'lucide-react'
import { useSearch } from '@/hooks/useSearch'
import { useDebounce } from '@/hooks/useDebounce'
import { BookCard } from '@/components/books/BookCard'
import { EmptyState } from '@/components/shared/EmptyState'
import type { ReadingStatus, ReadingMedium } from '@/types/reading'
import { READING_STATUSES, READING_STATUS_LABELS, READING_MEDIUMS } from '@/types/reading'

export function SearchPage() {
  const [params, setParams] = useSearchParams()
  const { results, loading, search } = useSearch()
  const [inputValue, setInputValue] = useState(params.get('q') ?? '')
  const [showFilters, setShowFilters] = useState(false)
  const [statusFilter, setStatusFilter] = useState<ReadingStatus | ''>('')
  const [mediumFilter, setMediumFilter] = useState<ReadingMedium | ''>('')
  const debouncedQuery = useDebounce(inputValue, 300)

  useEffect(() => {
    if (debouncedQuery) {
      search(debouncedQuery)
      setParams({ q: debouncedQuery })
    }
  }, [debouncedQuery, search, setParams])

  const clearAll = useCallback(() => {
    setInputValue('')
    setStatusFilter('')
    setMediumFilter('')
    search('')
    setParams({})
  }, [search, setParams])

  const filtered = results.filter((book) => {
    if (statusFilter && book.readingStatus !== statusFilter) return false
    if (mediumFilter && !book.readingMediums.includes(mediumFilter)) return false
    return true
  })

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-[28px] font-bold tracking-tight text-gray-900 mb-8">搜索</h1>

      {/* 搜索框容器 */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', width: '100%', maxWidth: '896px', marginBottom: '32px' }}>
        {/* 输入框外层容器 */}
        <div style={{ position: 'relative', flex: 1 }}>
          {/* 图标 */}
          <div style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: '#9CA3AF', pointerEvents: 'none' }}>
            <Search size={20} strokeWidth={2} />
          </div>

          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="搜索书名、作者、关键词..."
            style={{
              width: '100%',
              paddingLeft: '48px',
              paddingRight: '16px',
              paddingTop: '14px',
              paddingBottom: '14px',
              backgroundColor: '#FFFFFF',
              border: '1px solid #E5E7EB',
              borderRadius: '9999px',
              boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
              fontSize: '15px',
              outline: 'none',
            }}
            autoFocus
          />

          {inputValue && (
            <button
              onClick={clearAll}
              style={{ position: 'absolute', right: '16px', top: '50%', transform: 'translateY(-50%)', color: '#9CA3AF', cursor: 'pointer', background: 'none', border: 'none' }}
            >
              <X size={18} />
            </button>
          )}
        </div>

        {/* 筛选按钮 */}
        <button
          onClick={() => setShowFilters(!showFilters)}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            paddingLeft: '24px',
            paddingRight: '24px',
            paddingTop: '14px',
            paddingBottom: '14px',
            borderRadius: '9999px',
            boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
            fontSize: '15px',
            fontWeight: 500,
            flexShrink: 0,
            cursor: 'pointer',
            backgroundColor: showFilters ? '#111827' : '#FFFFFF',
            color: showFilters ? '#FFFFFF' : '#374151',
            border: showFilters ? 'none' : '1px solid #E5E7EB',
          }}
        >
          <SlidersHorizontal size={18} strokeWidth={2} />
          筛选
        </button>
      </div>

      {/* 筛选面板 */}
      {showFilters && (
        <div className="mb-8 p-6 bg-white rounded-3xl shadow-sm border border-gray-100 space-y-5">
          <div>
            <label className="text-[13px] font-semibold text-gray-500 mb-2.5 block">阅读状态</label>
            <div className="flex flex-wrap gap-2">
              <FilterChip
                active={!statusFilter}
                onClick={() => setStatusFilter('')}
                label="全部"
              />
              {READING_STATUSES.map((s) => (
                <FilterChip
                  key={s}
                  active={statusFilter === s}
                  onClick={() => setStatusFilter(statusFilter === s ? '' : s)}
                  label={READING_STATUS_LABELS[s]}
                />
              ))}
            </div>
          </div>
          <div>
            <label className="text-[13px] font-semibold text-gray-500 mb-2.5 block">阅读媒介</label>
            <div className="flex flex-wrap gap-2">
              {READING_MEDIUMS.map((m) => (
                <FilterChip
                  key={m}
                  active={mediumFilter === m}
                  onClick={() => setMediumFilter(mediumFilter === m ? '' : m)}
                  label={m}
                />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 结果 */}
      {loading ? (
        <div className="grid gap-6" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))' }}>
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="space-y-3">
              <div className="aspect-[2/3] bg-gray-100 rounded-2xl animate-pulse" />
              <div className="h-4 bg-gray-100 rounded-full animate-pulse w-3/4" />
              <div className="h-3 bg-gray-100 rounded-full animate-pulse w-1/2" />
            </div>
          ))}
        </div>
      ) : inputValue.trim() && filtered.length === 0 ? (
        <div className="text-center py-20">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 mb-5">
            <Search size={28} className="text-gray-400" strokeWidth={1.5} />
          </div>
          <p className="text-[16px] font-medium text-gray-500">没有找到匹配的书籍</p>
          <p className="text-[14px] text-gray-400 mt-1">试试其他关键词</p>
        </div>
      ) : !inputValue.trim() ? (
        <EmptyState
          icon={<Search size={32} strokeWidth={1.5} />}
          title="搜索你的书库"
          description="按书名、作者或关键词搜索"
          actionLabel="添加书籍"
        />
      ) : (
        <>
          <p className="text-[13px] text-gray-400 mb-4">
            找到 {filtered.length} 本书
          </p>
          <div className="grid gap-6" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))' }}>
            {filtered.map((book) => (
              <BookCard key={book.id} book={book} />
            ))}
          </div>
        </>
      )}
    </div>
  )
}

function FilterChip({
  active,
  onClick,
  label,
}: {
  active: boolean
  onClick: () => void
  label: string
}) {
  return (
    <button
      onClick={onClick}
      className={`px-4 py-2 rounded-full text-[13px] font-medium transition-all ${
        active
          ? 'bg-gray-900 text-white shadow-sm'
          : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
      }`}
    >
      {label}
    </button>
  )
}
