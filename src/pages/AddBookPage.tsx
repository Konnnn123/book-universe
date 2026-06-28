import { useState, useCallback, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Loader2, Search, X } from 'lucide-react'
import { toast } from 'sonner'
import { useDebounce } from '@/hooks/useDebounce'
import { useAISearch } from '@/hooks/useAISearch'
import { useAddBook } from '@/hooks/useBooks'
import { BookCover } from '@/components/books/BookCover'
import { KeywordTags } from '@/components/books/KeywordTags'
import { cn } from '@/lib/utils'
import type { BookSearchResult } from '@/services/ai/types'
import type { ReadingStatus, ReadingMedium } from '@/types/reading'
import { READING_STATUSES, READING_STATUS_LABELS, READING_MEDIUMS } from '@/types/reading'

type PageState = 'idle' | 'searching' | 'results' | 'preview' | 'manual' | 'saving'

export function AddBookPage() {
  const navigate = useNavigate()
  const { results, loading: aiLoading, error: aiError, search: aiSearch, clearResults } = useAISearch()
  const { addBook, loading: saving } = useAddBook()
  const inputRef = useRef<HTMLInputElement>(null)

  const [query, setQuery] = useState('')
  const [pageState, setPageState] = useState<PageState>('idle')
  const [selectedResult, setSelectedResult] = useState<BookSearchResult | null>(null)
  const [selectedIndex, setSelectedIndex] = useState(0)

  // Manual form state
  const [manualTitle, setManualTitle] = useState('')
  const [manualAuthor, setManualAuthor] = useState('')

  // User selections
  const [status, setStatus] = useState<ReadingStatus>('reading')
  const [mediums, setMediums] = useState<ReadingMedium[]>([])
  const [progress, setProgress] = useState('')
  const [whyRead, setWhyRead] = useState('')

  const debouncedQuery = useDebounce(query, 500)

  // Trigger search on debounced query
  useEffect(() => {
    if (debouncedQuery.trim().length >= 2) {
      aiSearch(debouncedQuery)
      setPageState('searching')
    } else if (debouncedQuery.trim().length === 0) {
      clearResults()
      setPageState('idle')
      setSelectedResult(null)
    }
  }, [debouncedQuery, aiSearch, clearResults])

  // Update page state based on results
  useEffect(() => {
    if (aiLoading) {
      setPageState('searching')
    } else if (results.length > 0) {
      setPageState('results')
      setSelectedIndex(0)
    } else if (query.trim().length >= 2) {
      setPageState('results') // no results found, but show the "no results" UI
    }
  }, [aiLoading, results, query])

  // Auto-focus input
  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  const handleSelectResult = useCallback(
    (result: BookSearchResult, index: number) => {
      setSelectedResult(result)
      setSelectedIndex(index)
      setPageState('preview')
    },
    []
  )

  const handleManualEntry = useCallback(() => {
    setManualTitle(query.trim())
    setSelectedResult(null)
    setPageState('manual')
  }, [query])

  const toggleMedium = useCallback((medium: ReadingMedium) => {
    setMediums((prev) =>
      prev.includes(medium) ? prev.filter((m) => m !== medium) : [...prev, medium]
    )
  }, [])

  const handleSubmit = useCallback(async () => {
    const title = selectedResult?.title ?? manualTitle
    const author = (selectedResult?.author ?? manualAuthor) || null

    if (!title.trim()) {
      toast.error('请输入书名')
      return
    }

    setPageState('saving')

    const book = await addBook({
      title: title.trim(),
      subtitle: selectedResult?.subtitle ?? null,
      author: author ?? null,
      publisher: selectedResult?.publisher ?? null,
      publishDate: selectedResult?.publishDate ?? null,
      isbn: selectedResult?.isbn ?? null,
      cover: selectedResult?.coverUrl ?? null,
      language: selectedResult?.language ?? 'zh',
      pages: selectedResult?.pages ?? null,
      description: selectedResult?.description ?? null,
      keywords: selectedResult?.keywords ?? [],
      readingStatus: status,
      readingMediums: mediums,
      readingProgress: progress || null,
      whyRead: whyRead || null,
    })

    if (book) {
      toast.success(`「${book.title}」已添加到书库`)
      navigate(`/books/${book.id}`)
    } else {
      toast.error('添加失败，请重试')
      setPageState('preview')
    }
  }, [selectedResult, manualTitle, manualAuthor, status, mediums, progress, whyRead, addBook, navigate])

  // Keyboard handling
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (pageState === 'results' && results.length > 0) {
        if (e.key === 'ArrowDown') {
          e.preventDefault()
          setSelectedIndex((prev) => Math.min(prev + 1, results.length - 1))
        } else if (e.key === 'ArrowUp') {
          e.preventDefault()
          setSelectedIndex((prev) => Math.max(prev - 1, 0))
        } else if (e.key === 'Enter' && results[selectedIndex]) {
          e.preventDefault()
          handleSelectResult(results[selectedIndex], selectedIndex)
        }
      } else if (pageState === 'preview' || pageState === 'manual') {
        if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
          e.preventDefault()
          handleSubmit()
        }
      }
    },
    [pageState, results, selectedIndex, handleSelectResult, handleSubmit]
  )

  const isLoading = aiLoading || pageState === 'searching'
  const showNoResults = pageState === 'results' && results.length === 0 && query.trim().length >= 2

  return (
    <div className="max-w-5xl mx-auto" onKeyDown={handleKeyDown}>
      {/* Back button */}
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-1.5 text-[13px] text-text-secondary hover:text-text-primary transition-colors mb-6"
      >
        <ArrowLeft size={16} />
        <span>返回</span>
      </button>

      <h1 className="text-[28px] font-bold text-text-primary tracking-tight mb-6">
        添加书籍
      </h1>

      {/* Search input */}
      <div style={{ position: 'relative', marginBottom: '24px' }}>
        <div style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#AEAEB2', pointerEvents: 'none' }}>
          <Search size={18} />
        </div>
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="输入书名或作者..."
          style={{
            width: '100%',
            height: '48px',
            paddingLeft: '42px',
            paddingRight: '42px',
            border: '1px solid #E5E5E7',
            borderRadius: '12px',
            backgroundColor: '#FFFFFF',
            fontSize: '15px',
            color: '#1D1D1F',
            outline: 'none',
          }}
          autoComplete="off"
        />
        {query && (
          <button
            onClick={() => {
              setQuery('')
              clearResults()
              setPageState('idle')
              setSelectedResult(null)
            }}
            style={{ position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)', color: '#AEAEB2', cursor: 'pointer', background: 'none', border: 'none' }}
          >
            <X size={16} />
          </button>
        )}
      </div>

      {/* Error state */}
      {aiError && (
        <div className="mb-6 p-4 rounded-xl bg-danger/5 border border-danger/20">
          <p className="text-[13px] text-danger font-medium mb-2">{aiError}</p>
          <button
            onClick={handleManualEntry}
            className="text-[13px] text-accent font-medium hover:underline"
          >
            手动输入书籍信息 →
          </button>
        </div>
      )}

      {/* Loading skeleton */}
      {isLoading && (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="flex items-center gap-4 p-4 rounded-xl bg-bg-secondary animate-pulse"
            >
              <div className="w-12 h-16 bg-gray-200 rounded-md" />
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-gray-200 rounded w-1/3" />
                <div className="h-3 bg-gray-200 rounded w-1/4" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Results list */}
      {pageState === 'results' && results.length > 0 && (
        <div className="flex gap-6">
          {/* Results panel */}
          <div className="flex-1 min-w-0">
            <p className="text-[12px] text-text-tertiary mb-3">
              AI 搜索结果 · {results.length} 本
            </p>
            <div className="space-y-2">
              {results.map((result, index) => (
                <button
                  key={`${result.title}-${result.author}`}
                  onClick={() => handleSelectResult(result, index)}
                  className={cn(
                    'w-full flex items-center gap-4 p-3 rounded-xl text-left transition-colors',
                    index === selectedIndex
                      ? 'bg-accent/5 border border-accent/20'
                      : 'border border-transparent hover:bg-bg-secondary'
                  )}
                >
                  <BookCover
                    title={result.title}
                    author={result.author}
                    className="w-12"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-[14px] font-semibold text-text-primary truncate">
                      {result.title}
                    </p>
                    <p className="text-[12px] text-text-secondary truncate mt-0.5">
                      {result.author}
                      {result.publishDate && ` · ${result.publishDate}`}
                      {result.publisher && ` · ${result.publisher}`}
                    </p>
                    <p className="text-[12px] text-text-tertiary line-clamp-1 mt-1">
                      {result.description}
                    </p>
                  </div>
                  <span className="text-[11px] text-text-tertiary shrink-0">
                    {result.language.toUpperCase()} · {result.pages ? `${result.pages}页` : '?'}
                  </span>
                </button>
              ))}
            </div>
            <button
              onClick={handleManualEntry}
              className="mt-3 text-[13px] text-text-secondary hover:text-accent transition-colors"
            >
              + 手动输入
            </button>
          </div>

          {/* Preview panel (placeholder when no selection) */}
          <div className="w-80 shrink-0">
            <div className="rounded-xl border border-border p-6 text-center">
              <p className="text-[13px] text-text-tertiary">
                选择一本以预览详情
              </p>
            </div>
          </div>
        </div>
      )}

      {/* No results */}
      {showNoResults && !isLoading && (
        <div className="text-center py-16">
          <p className="text-[15px] text-text-secondary mb-2">
            未找到「{query.trim()}」的相关结果
          </p>
          <p className="text-[13px] text-text-tertiary mb-6">
            AI 可能不认识这本书，或者书名输入有误
          </p>
          <button
            onClick={handleManualEntry}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-accent text-white text-[14px] font-semibold hover:bg-accent-hover transition-colors"
          >
            手动输入
          </button>
        </div>
      )}

      {/* Preview / Manual entry */}
      {(pageState === 'preview' || pageState === 'manual') && (
        <div className="flex gap-6">
          {/* Metadata display */}
          <div className="flex-1 min-w-0">
            <BookCover
              title={selectedResult?.title ?? manualTitle}
              author={(selectedResult?.author ?? manualAuthor) || undefined}
              className="w-40 mb-4"
            />

            {pageState === 'manual' ? (
              <div className="space-y-3">
                <input
                  type="text"
                  value={manualTitle}
                  onChange={(e) => setManualTitle(e.target.value)}
                  placeholder="书名 *"
                  className="w-full px-3 py-2 rounded-lg border border-border text-[15px] font-semibold outline-none focus:border-accent"
                />
                <input
                  type="text"
                  value={manualAuthor}
                  onChange={(e) => setManualAuthor(e.target.value)}
                  placeholder="作者"
                  className="w-full px-3 py-2 rounded-lg border border-border text-[14px] outline-none focus:border-accent"
                />
              </div>
            ) : selectedResult ? (
              <div className="space-y-2">
                <h2 className="text-[22px] font-bold text-text-primary leading-tight">
                  {selectedResult.title}
                </h2>
                {selectedResult.subtitle && (
                  <p className="text-[15px] text-text-secondary">{selectedResult.subtitle}</p>
                )}
                <div className="text-[14px] text-text-secondary space-y-0.5">
                  <p>{selectedResult.author}</p>
                  {selectedResult.publisher && selectedResult.publishDate && (
                    <p>
                      {selectedResult.publisher}, {selectedResult.publishDate}
                    </p>
                  )}
                  {selectedResult.isbn && (
                    <p className="text-[12px] text-text-tertiary font-mono">
                      ISBN: {selectedResult.isbn}
                    </p>
                  )}
                  <p className="text-[12px] text-text-tertiary">
                    {selectedResult.language.toUpperCase()}
                    {selectedResult.pages && ` · ${selectedResult.pages} 页`}
                  </p>
                </div>
                {selectedResult.description && (
                  <p className="text-[14px] text-text-secondary leading-relaxed mt-3">
                    {selectedResult.description}
                  </p>
                )}
                {selectedResult.keywords.length > 0 && (
                  <KeywordTags keywords={selectedResult.keywords} className="mt-3" />
                )}
              </div>
            ) : null}
          </div>

          {/* Form panel */}
          <div className="w-80 shrink-0">
            <div className="rounded-xl border border-border p-5 space-y-5 sticky top-8">
              {/* Status */}
              <div>
                <label className="block text-[12px] font-semibold text-text-secondary mb-2">
                  阅读状态
                </label>
                <div className="flex gap-2">
                  {READING_STATUSES.map((s) => (
                    <button
                      key={s}
                      onClick={() => setStatus(s)}
                      className={cn(
                        'flex-1 py-2 rounded-lg text-[13px] font-medium transition-colors border',
                        status === s
                          ? 'bg-accent text-white border-accent'
                          : 'bg-white text-text-secondary border-border hover:bg-bg-secondary'
                      )}
                    >
                      {READING_STATUS_LABELS[s]}
                    </button>
                  ))}
                </div>
              </div>

              {/* Mediums */}
              <div>
                <label className="block text-[12px] font-semibold text-text-secondary mb-2">
                  阅读媒介
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {READING_MEDIUMS.map((medium) => (
                    <button
                      key={medium}
                      onClick={() => toggleMedium(medium)}
                      className={cn(
                        'px-3 py-1.5 rounded-lg text-[12px] font-medium transition-colors border',
                        mediums.includes(medium)
                          ? 'bg-accent/10 text-accent border-accent/30'
                          : 'bg-white text-text-secondary border-border hover:bg-bg-secondary'
                      )}
                    >
                      {medium}
                    </button>
                  ))}
                </div>
              </div>

              {/* Progress */}
              <div>
                <label className="block text-[12px] font-semibold text-text-secondary mb-2">
                  阅读进度
                </label>
                <input
                  type="text"
                  value={progress}
                  onChange={(e) => setProgress(e.target.value)}
                  placeholder="P135 / Chapter 4 / 42%"
                  className="w-full px-3 py-2 rounded-lg border border-border text-[14px] outline-none focus:border-accent transition-colors"
                />
              </div>

              {/* Why read */}
              <div>
                <label className="block text-[12px] font-semibold text-text-secondary mb-2">
                  为什么想看？
                  <span className="text-text-tertiary ml-1 font-normal">（可选）</span>
                </label>
                <input
                  type="text"
                  value={whyRead}
                  onChange={(e) => setWhyRead(e.target.value)}
                  placeholder="还记得为什么想看吗？"
                  className="w-full px-3 py-2 rounded-lg border border-border text-[14px] outline-none focus:border-accent transition-colors"
                />
              </div>

              {/* Submit */}
              <button
                onClick={handleSubmit}
                disabled={saving}
                className={cn(
                  'w-full flex items-center justify-center gap-2 py-2.5 rounded-lg text-[14px] font-semibold transition-colors',
                  'bg-accent text-white hover:bg-accent-hover',
                  saving && 'opacity-60 cursor-not-allowed'
                )}
              >
                {saving ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    <span>添加中...</span>
                  </>
                ) : (
                  <>
                    <span>添加到书库</span>
                    <kbd className="text-[11px] opacity-60 ml-1">⌘↵</kbd>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Idle state (no query) */}
      {pageState === 'idle' && (
        <div style={{ textAlign: 'center', paddingTop: 80, paddingBottom: 80 }}>
          <p style={{ fontSize: 15, color: '#86868B' }}>
            输入书名或作者，AI 将自动搜索并补全书籍信息
          </p>
          <p style={{ fontSize: 13, color: '#AEAEB2', marginTop: 8 }}>
            支持中英文搜索 · 10 秒添加一本书
          </p>
        </div>
      )}
    </div>
  )
}
