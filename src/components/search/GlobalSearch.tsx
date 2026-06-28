import { useState, useEffect, useCallback, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, Plus } from 'lucide-react'
import { useSearch } from '@/hooks/useSearch'
import { useDebounce } from '@/hooks/useDebounce'
import { cn } from '@/lib/utils'

export function GlobalSearch() {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [selectedIndex, setSelectedIndex] = useState(0)
  const { results, search } = useSearch()
  const navigate = useNavigate()
  const inputRef = useRef<HTMLInputElement>(null)
  const debouncedQuery = useDebounce(query, 200)

  // Cmd+K / Ctrl+K to open
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setOpen((prev) => !prev)
      }
      if (e.key === 'Escape') {
        setOpen(false)
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  // Reset state on open
  useEffect(() => {
    if (open) {
      setQuery('')
      setSelectedIndex(0)
      setTimeout(() => inputRef.current?.focus(), 50)
    }
  }, [open])

  // Search on debounced query
  useEffect(() => {
    if (debouncedQuery.trim()) {
      search(debouncedQuery)
    }
  }, [debouncedQuery, search])

  const handleNavigate = useCallback(
    (path: string) => {
      setOpen(false)
      navigate(path)
    },
    [navigate]
  )

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setSelectedIndex((prev) => Math.min(prev + 1, results.length))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setSelectedIndex((prev) => Math.max(prev - 1, 0))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      if (results[selectedIndex]) {
        handleNavigate(`/books/${results[selectedIndex].id}`)
      } else if (query.trim()) {
        handleNavigate(`/add?q=${encodeURIComponent(query.trim())}`)
      }
    }
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[15vh]">
      <div className="absolute inset-0 bg-black/20" onClick={() => setOpen(false)} />
      <div className="relative w-full max-w-lg bg-white rounded-xl shadow-2xl border border-border overflow-hidden">
        {/* Search input */}
        <div className="flex items-center gap-2 px-4 h-12 border-b border-border">
          <Search size={16} className="text-text-tertiary shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setSelectedIndex(0)
            }}
            onKeyDown={handleKeyDown}
            placeholder="搜索书籍或输入命令..."
            className="flex-1 text-[14px] text-text-primary placeholder:text-text-tertiary bg-transparent outline-none"
          />
          <kbd className="text-[11px] text-text-tertiary bg-bg-secondary px-1.5 py-0.5 rounded font-mono">
            esc
          </kbd>
        </div>

        {/* Results */}
        <div className="max-h-64 overflow-y-auto py-2">
          {results.length > 0 ? (
            results.map((book, index) => (
              <button
                key={book.id}
                onClick={() => handleNavigate(`/books/${book.id}`)}
                onMouseEnter={() => setSelectedIndex(index)}
                className={cn(
                  'w-full flex items-center gap-3 px-4 py-2.5 text-left transition-colors',
                  index === selectedIndex ? 'bg-accent/5' : 'hover:bg-bg-secondary'
                )}
              >
                <Search size={14} className="text-text-tertiary shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-[14px] font-medium text-text-primary truncate">
                    {book.title}
                  </p>
                  {book.author && (
                    <p className="text-[12px] text-text-tertiary truncate">{book.author}</p>
                  )}
                </div>
              </button>
            ))
          ) : query.trim() ? (
            <button
              onClick={() => handleNavigate(`/add?q=${encodeURIComponent(query.trim())}`)}
              className="w-full flex items-center gap-3 px-4 py-2.5 text-left hover:bg-bg-secondary transition-colors"
            >
              <Plus size={14} className="text-text-tertiary shrink-0" />
              <p className="text-[14px] text-text-secondary">
                通过 AI 搜索添加「{query.trim()}」
              </p>
            </button>
          ) : (
            <div className="px-4 py-6 text-center">
              <p className="text-[13px] text-text-tertiary">
                输入书名或作者进行搜索
              </p>
            </div>
          )}
        </div>

        {/* Footer hint */}
        <div className="px-4 py-2 border-t border-border flex items-center gap-4 text-[11px] text-text-tertiary">
          <span>
            <kbd className="font-mono bg-bg-secondary px-1 py-0.5 rounded">↑↓</kbd> 导航
          </span>
          <span>
            <kbd className="font-mono bg-bg-secondary px-1 py-0.5 rounded">↵</kbd> 选择
          </span>
          <span>
            <kbd className="font-mono bg-bg-secondary px-1 py-0.5 rounded">esc</kbd> 关闭
          </span>
        </div>
      </div>
    </div>
  )
}
