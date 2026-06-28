import { useState, useRef, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, Trash2, CheckCircle, BookOpen, Bookmark, Pencil } from 'lucide-react'
import { toast } from 'sonner'
import { useBook } from '@/hooks/useBook'
import { useUpdateBook, useDeleteBook } from '@/hooks/useBooks'
import { useAppDispatch } from '@/store/AppContext'
import { BookCover } from '@/components/books/BookCover'
import { StatusBadge } from '@/components/books/StatusBadge'
import { MediumBadge } from '@/components/books/MediumBadge'
import { KeywordTags } from '@/components/books/KeywordTags'
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'
import { formatProgress } from '@/lib/readingProgress'
import { LANGUAGES } from '@/lib/constants'
import { cn } from '@/lib/utils'
import { format } from 'date-fns'
import type { ReadingStatus } from '@/types/reading'
import { READING_STATUS_LABELS } from '@/types/reading'

// ── Inline edit helper ─────────────────────────────────────

function InlineEdit({
  value,
  onSave,
  placeholder,
  isTitle,
  isSelect,
  selectOptions,
}: {
  value: string
  onSave: (v: string) => void
  placeholder?: string
  isTitle?: boolean
  isSelect?: boolean
  selectOptions?: { code: string; label: string }[]
}) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState('')
  const inputRef = useRef<HTMLInputElement | HTMLSelectElement>(null)

  const start = () => {
    setDraft(value)
    setEditing(true)
    setTimeout(() => inputRef.current?.focus(), 50)
  }

  const save = () => {
    const trimmed = draft.trim()
    if (trimmed && trimmed !== value) onSave(trimmed)
    setEditing(false)
  }

  const cancel = () => setEditing(false)

  const inputStyle = {
    width: '100%',
    padding: '4px 8px',
    border: '1px solid #D1D5DB',
    borderRadius: '8px',
    fontSize: isTitle ? '18px' : '14px',
    fontWeight: isTitle ? 700 : 400,
    outline: 'none',
    background: '#FFF',
  }

  if (editing) {
    if (isSelect && selectOptions) {
      return (
        <select
          ref={inputRef as React.Ref<HTMLSelectElement>}
          value={draft}
          onChange={(e) => {
            setDraft(e.target.value)
            onSave(e.target.value)
            setEditing(false)
          }}
          onBlur={cancel}
          style={{ ...inputStyle, cursor: 'pointer' }}
        >
          {selectOptions.map((o) => (
            <option key={o.code} value={o.code}>{o.label}</option>
          ))}
        </select>
      )
    }
    return (
      <input
        ref={inputRef as React.Ref<HTMLInputElement>}
        type="text"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={save}
        onKeyDown={(e) => {
          if (e.key === 'Enter') save()
          if (e.key === 'Escape') cancel()
        }}
        placeholder={placeholder}
        style={inputStyle}
      />
    )
  }

  if (!value && placeholder) {
    return (
      <button onClick={start} className="text-gray-400 hover:text-gray-600 text-left transition-colors">
        {placeholder} <Pencil size={11} className="inline opacity-40" />
      </button>
    )
  }

  return (
    <button onClick={start} className="group text-left hover:opacity-70 transition-opacity" title="点击编辑">
      {value}
      <Pencil size={11} className="inline ml-1.5 opacity-0 group-hover:opacity-40 transition-opacity align-baseline" />
    </button>
  )
}

// ── Main ────────────────────────────────────────────────────

export function BookDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { book, loading } = useBook(id)
  const { updateBook } = useUpdateBook()
  const { deleteBook } = useDeleteBook()
  const dispatch = useAppDispatch()
  const [showDelete, setShowDelete] = useState(false)
  const [editingProgress, setEditingProgress] = useState(false)
  const [progressDraft, setProgressDraft] = useState('')
  const progressInputRef = useRef<HTMLInputElement>(null)

  const refresh = useCallback(() => dispatch({ type: 'REFRESH' }), [dispatch])

  const handleFieldSave = useCallback(
    async (field: string, value: string) => {
      await updateBook(book!.id, { [field]: value })
      refresh()
      toast.success('已更新')
    },
    [book, updateBook, refresh],
  )

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="flex gap-8">
          <div className="w-40 h-60 bg-gray-100 rounded-xl animate-pulse shrink-0" />
          <div className="flex-1 space-y-4">
            <div className="h-8 bg-gray-100 rounded animate-pulse w-1/2" />
            <div className="h-5 bg-gray-100 rounded animate-pulse w-1/3" />
            <div className="h-4 bg-gray-100 rounded animate-pulse w-3/4" />
          </div>
        </div>
      </div>
    )
  }

  if (!book) {
    return (
      <div className="max-w-4xl mx-auto text-center py-20">
        <p style={{ fontSize: 15, color: '#86868B' }}>未找到该书</p>
        <button onClick={() => navigate(-1)} style={{ marginTop: 16, fontSize: 14, color: '#0071E3', fontWeight: 500, border: 'none', background: 'none', cursor: 'pointer' }}>
          返回
        </button>
      </div>
    )
  }

  const handleStatusChange = async (status: ReadingStatus) => {
    const updates: { readingStatus: ReadingStatus; readingProgress?: string | null } = { readingStatus: status }
    if (status === 'reading') {
      if (!book.readingProgress) {
        updates.readingProgress = '10%'
      } else {
        const pct = parseInt(book.readingProgress, 10)
        if (!isNaN(pct) && pct >= 100) {
          updates.readingProgress = '0%'
        }
      }
    }
    const updated = await updateBook(book.id, updates)
    if (updated) {
      toast.success(`已标记为「${READING_STATUS_LABELS[status]}」`)
      refresh()
    }
  }

  const handleDelete = async () => {
    await deleteBook(book.id)
    toast.success(`「${book.title}」已删除`)
    navigate('/all')
  }

  const handleProgressSave = async () => {
    const trimmed = progressDraft.trim()
    await updateBook(book.id, { readingProgress: trimmed || null })
    setEditingProgress(false)
    refresh()
    toast.success('进度已更新')
  }

  return (
    <div className="max-w-4xl mx-auto">
      <button
        onClick={() => navigate(-1)}
        style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, color: '#86868B', border: 'none', background: 'none', cursor: 'pointer', marginBottom: 24 }}
      >
        <ArrowLeft size={16} />
        <span>返回</span>
      </button>

      <div className="flex gap-8">
        <BookCover title={book.title} author={book.author ?? undefined} className="w-40" />

        <div className="flex-1 min-w-0 space-y-5">
          <div>
            <div className="flex items-start justify-between gap-4">
              <div style={{ flex: 1 }}>
                <h1 style={{ fontSize: 28, fontWeight: 700, color: '#1D1D1F', lineHeight: 1.2 }}>
                  <InlineEdit value={book.title} onSave={(v) => handleFieldSave('title', v)} isTitle placeholder="点击添加书名" />
                </h1>
                <div style={{ fontSize: 15, color: '#86868B', marginTop: 4 }}>
                  <InlineEdit value={book.subtitle ?? ''} onSave={(v) => handleFieldSave('subtitle', v)} placeholder="添加副标题" />
                </div>
              </div>
              <button
                onClick={() => setShowDelete(true)}
                style={{ padding: 8, borderRadius: 8, color: '#AEAEB2', border: 'none', background: 'none', cursor: 'pointer', flexShrink: 0 }}
                aria-label="删除"
              >
                <Trash2 size={16} />
              </button>
            </div>

            <div className="flex items-center gap-3 mt-3">
              <StatusBadge status={book.readingStatus} />
              {editingProgress ? (
                <input
                  ref={progressInputRef}
                  type="text"
                  value={progressDraft}
                  onChange={(e) => setProgressDraft(e.target.value)}
                  onBlur={handleProgressSave}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleProgressSave()
                    if (e.key === 'Escape') setEditingProgress(false)
                  }}
                  placeholder="P135 / 42%"
                  style={{ width: 120, padding: '4px 10px', border: '1px solid #D1D5DB', borderRadius: 8, fontSize: 13, outline: 'none' }}
                />
              ) : (
                <button
                  onClick={() => { setProgressDraft(book.readingProgress ?? ''); setEditingProgress(true); setTimeout(() => progressInputRef.current?.focus(), 50) }}
                  className="inline-flex items-center gap-1.5 text-[13px] text-gray-500 hover:text-gray-700 transition-colors group"
                  style={{ border: 'none', background: 'none', cursor: 'pointer' }}
                >
                  {book.readingProgress ? (
                    <span className="inline-flex items-center gap-1.5">
                      <span style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: '#0071E3' }} />
                      {formatProgress(book.readingProgress)}
                    </span>
                  ) : (
                    <span style={{ color: '#AEAEB2' }}>添加进度...</span>
                  )}
                  <Pencil size={11} style={{ opacity: 0 }} className="group-hover:opacity-100" />
                </button>
              )}
            </div>
          </div>

          {/* Meta fields — all inline editable */}
          <div style={{ fontSize: 14, color: '#86868B', lineHeight: 1.8 }}>
            <div>
              <span style={{ fontSize: 12, color: '#AEAEB2' }}>作者 </span>
              <InlineEdit value={book.author ?? ''} onSave={(v) => handleFieldSave('author', v)} placeholder="添加作者" />
            </div>
            <div>
              <span style={{ fontSize: 12, color: '#AEAEB2' }}>出版社 </span>
              <InlineEdit value={book.publisher ?? ''} onSave={(v) => handleFieldSave('publisher', v)} placeholder="添加出版社" />
            </div>
            <div>
              <span style={{ fontSize: 12, color: '#AEAEB2' }}>出版日期 </span>
              <InlineEdit value={book.publishDate ?? ''} onSave={(v) => handleFieldSave('publishDate', v)} placeholder="添加出版日期" />
            </div>
            {book.isbn && (
              <div style={{ fontFamily: 'monospace', fontSize: 12, color: '#AEAEB2' }}>
                ISBN {book.isbn}
              </div>
            )}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: 12, color: '#AEAEB2' }}>语言 </span>
              <InlineEdit
                value={book.language}
                onSave={(v) => handleFieldSave('language', v)}
                isSelect
                selectOptions={[...LANGUAGES]}
              />
            </div>
            {book.pages && <span> · {book.pages} 页</span>}
          </div>

          {book.description && (
            <p style={{ fontSize: 14, color: '#86868B', lineHeight: 1.6 }}>{book.description}</p>
          )}

          {book.keywords.length > 0 && <KeywordTags keywords={book.keywords} />}

          {book.readingMediums.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {book.readingMediums.map((m) => (<MediumBadge key={m} medium={m} />))}
            </div>
          )}

          {book.whyRead && (
            <div style={{ padding: 16, borderRadius: 12, background: '#F5F5F7' }}>
              <p style={{ fontSize: 11, fontWeight: 600, color: '#AEAEB2', marginBottom: 4 }}>为什么想看</p>
              <InlineEdit value={book.whyRead ?? ''} onSave={(v) => handleFieldSave('whyRead', v)} placeholder="添加理由" />
            </div>
          )}

          <div className="flex items-center gap-2 pt-2">
            <button onClick={() => handleStatusChange('wishlist')} className={cn('inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[13px] font-medium transition-colors border', book.readingStatus === 'wishlist' ? 'bg-blue-50 text-blue-700 border-blue-200' : 'text-text-secondary border-border hover:bg-bg-secondary')}>
              <Bookmark size={14} />想看
            </button>
            <button onClick={() => handleStatusChange('reading')} className={cn('inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[13px] font-medium transition-colors border', book.readingStatus === 'reading' ? 'bg-amber-50 text-amber-700 border-amber-200' : 'text-text-secondary border-border hover:bg-bg-secondary')}>
              <BookOpen size={14} />正在阅读
            </button>
            <button onClick={() => handleStatusChange('finished')} className={cn('inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[13px] font-medium transition-colors border', book.readingStatus === 'finished' ? 'bg-green-50 text-green-700 border-green-200' : 'text-text-secondary border-border hover:bg-bg-secondary')}>
              <CheckCircle size={14} />已完成
            </button>
          </div>

          <p style={{ fontSize: 12, color: '#AEAEB2' }}>
            更新于 {format(new Date(book.updatedAt), 'yyyy-MM-dd HH:mm')}
          </p>
        </div>
      </div>

      <ConfirmDialog open={showDelete} title="删除书籍" message={`确定要删除「${book.title}」吗？`} confirmLabel="删除" onConfirm={handleDelete} onCancel={() => setShowDelete(false)} destructive />
    </div>
  )
}
