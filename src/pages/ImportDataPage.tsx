import { useState, useCallback, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Upload,
  FileSpreadsheet,
  FileText,
  Check,
  AlertCircle,
  Table,
  X,
  Loader2,
  Square,
  SquareCheck,
} from 'lucide-react'
import { toast } from 'sonner'
import * as XLSX from 'xlsx'
import { PageHeader } from '@/components/shared/PageHeader'
import { bookRepository } from '@/db/repository'
import { generateId } from '@/lib/id'
import { cn } from '@/lib/utils'
import { READING_STATUSES, READING_STATUS_LABELS } from '@/types/reading'
import type { ReadingStatus } from '@/types/reading'

// ── Types ─────────────────────────────────────────────────────

interface ParsedBook {
  id: string // temp id for React key + selection tracking
  title: string
  author: string
  progress: number
  status: ReadingStatus
  publisher: string
  language: string
  isbn: string
  source: 'kobo' | 'notion' | 'unknown'
}

type SourceFormat = 'kobo' | 'notion' | 'simple-list' | 'unknown'

// ── Detectors ─────────────────────────────────────────────────

function detectFormat(columns: string[], _rows: Record<string, unknown>[]): SourceFormat {
  const colSet = new Set(columns)

  if (colSet.has('ContentType') && colSet.has('___PercentRead') && colSet.has('ReadStatus')) {
    return 'kobo'
  }
  if (columns.length === 1) {
    return 'simple-list'
  }
  if ((colSet.has('名稱') || colSet.has('Name') || colSet.has('Title')) && columns.length <= 3) {
    return 'notion'
  }
  return 'unknown'
}

// ── Parsers ───────────────────────────────────────────────────

function parseKoboRows(rows: Record<string, unknown>[]): { books: ParsedBook[]; skipped: number } {
  const books: ParsedBook[] = []
  let skipped = 0

  for (const row of rows) {
    const ct = Number(row['ContentType'])
    if (ct !== 6) {
      skipped++
      continue
    }
    const title = String(row['Title'] ?? '').trim()
    if (!title) {
      skipped++
      continue
    }

    const raw = String(row['___PercentRead'] ?? '0')
    const progress = Math.min(100, Math.max(0, parseInt(raw, 10) || 0))
    const rs = Number(row['ReadStatus'])
    const status: ReadingStatus =
      rs === 2 || progress >= 100 ? 'finished' : rs === 1 ? 'reading' : 'wishlist'

    books.push({
      id: generateId(),
      title,
      author: String(row['Attribution'] ?? '').trim(),
      progress,
      status,
      publisher: String(row['Publisher'] ?? '').trim(),
      language: String(row['Language'] ?? 'zh').trim(),
      isbn: String(row['ISBN'] ?? '').trim(),
      source: 'kobo',
    })
  }
  return { books, skipped }
}

function parseNotionRows(rows: Record<string, unknown>[]): { books: ParsedBook[]; skipped: number } {
  const books: ParsedBook[] = []
  const key = Object.keys(rows[0] ?? {})[0] ?? '名稱'

  for (const row of rows) {
    const title = String(row[key] ?? '').trim()
    if (title) {
      books.push({
        id: generateId(),
        title,
        author: '',
        progress: 100,
        status: 'finished', // Notion books are already read
        publisher: '',
        language: 'zh',
        isbn: '',
        source: 'notion',
      })
    }
  }
  return { books, skipped: 0 }
}

// ── Helpers ───────────────────────────────────────────────────

function readFileAsArrayBuffer(file: File): Promise<ArrayBuffer> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as ArrayBuffer)
    reader.onerror = () => reject(new Error('文件读取失败'))
    reader.readAsArrayBuffer(file)
  })
}

function readFileAsText(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = () => reject(new Error('文件读取失败'))
    reader.readAsText(file)
  })
}

// ── Component ─────────────────────────────────────────────────

export function ImportDataPage() {
  const navigate = useNavigate()
  const [step, setStep] = useState<'upload' | 'parsing' | 'preview' | 'importing' | 'done' | 'error'>('upload')
  const [parsedBooks, setParsedBooks] = useState<ParsedBook[]>([])
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [fileName, setFileName] = useState<string | null>(null)
  const [detectedFormat, setDetectedFormat] = useState<SourceFormat>('unknown')
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [importStats, setImportStats] = useState({ success: 0, skipped: 0, duplicates: 0 })
  const fileInputRef = useRef<HTMLInputElement>(null)

  // ── Parse ────────────────────────────────────────────────

  const parseFile = useCallback(async (file: File) => {
    setStep('parsing')
    setFileName(file.name)
    setErrorMessage(null)
    setDetectedFormat('unknown')

    try {
      const isCSV = file.name.toLowerCase().endsWith('.csv')
      const isExcel = file.name.toLowerCase().match(/\.xlsx?$/)

      let rows: Record<string, unknown>[]
      if (isCSV) {
        const text = await readFileAsText(file)
        const workbook = XLSX.read(text, { type: 'string', raw: true })
        const sheetName = workbook.SheetNames[0]
        if (!sheetName) throw new Error('文件中没有找到数据表')
        rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(workbook.Sheets[sheetName], { defval: '' })
      } else if (isExcel) {
        const data = await readFileAsArrayBuffer(file)
        const workbook = XLSX.read(data, { type: 'array', raw: true })
        const sheetName = workbook.SheetNames[0]
        if (!sheetName) throw new Error('Excel 文件中没有找到数据表')
        rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(workbook.Sheets[sheetName], { defval: '' })
      } else {
        throw new Error('不支持的文件格式，请上传 .csv 或 .xlsx 文件')
      }

      if (!rows || rows.length === 0) throw new Error('文件中没有数据行')

      const columns = Object.keys(rows[0])
      const format = detectFormat(columns, rows)
      setDetectedFormat(format)

      let result: { books: ParsedBook[]; skipped: number }
      switch (format) {
        case 'kobo':   result = parseKoboRows(rows); break
        case 'notion':
        case 'simple-list': result = parseNotionRows(rows); break
        default:
          throw new Error(
            `无法识别文件格式。检测到 ${columns.length} 列: ${columns.slice(0, 8).join(', ')}${columns.length > 8 ? '...' : ''}。请确认文件内容。`
          )
      }

      if (result.books.length === 0) {
        throw new Error(
          `在 ${rows.length} 行数据中没有找到有效书籍。${result.skipped > 0 ? `已跳过 ${result.skipped} 条无关数据。` : ''}`
        )
      }

      setParsedBooks(result.books)
      // Select all by default
      setSelectedIds(new Set(result.books.map((b) => b.id)))
      setStep('preview')
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : '解析文件失败')
      setStep('error')
    }
  }, [])

  // ── Selection ────────────────────────────────────────────

  const toggleSelectAll = useCallback(() => {
    if (selectedIds.size === parsedBooks.length) {
      setSelectedIds(new Set())
    } else {
      setSelectedIds(new Set(parsedBooks.map((b) => b.id)))
    }
  }, [parsedBooks, selectedIds])

  const toggleSelectOne = useCallback(
    (id: string) => {
      setSelectedIds((prev) => {
        const next = new Set(prev)
        if (next.has(id)) next.delete(id)
        else next.add(id)
        return next
      })
    },
    [],
  )

  // ── Inline status edit ───────────────────────────────────

  const cycleStatus = useCallback((bookId: string) => {
    setParsedBooks((prev) =>
      prev.map((b) => {
        if (b.id !== bookId) return b
        const idx = READING_STATUSES.indexOf(b.status)
        const next = READING_STATUSES[(idx + 1) % READING_STATUSES.length]
        return { ...b, status: next }
      }),
    )
  }, [])

  // ── Batch set all to a status ─────────────────────────────

  const batchSetStatus = useCallback((status: ReadingStatus) => {
    setParsedBooks((prev) => prev.map((b) => ({ ...b, status })))
  }, [])

  // ── Import ───────────────────────────────────────────────

  const handleImport = useCallback(async () => {
    const toImport = parsedBooks.filter((b) => selectedIds.has(b.id))
    if (toImport.length === 0) {
      toast.error('请至少选择一本书')
      return
    }

    setStep('importing')
    let success = 0
    let skipped = 0
    let duplicates = 0

    for (const book of toImport) {
      try {
        // Check for duplicates by title + author
        const existing = await bookRepository.findByTitleAndAuthor(
          book.title,
          book.author || '',
        )
        if (existing) {
          duplicates++
          continue
        }

        await bookRepository.insert({
          title: book.title,
          subtitle: null,
          author: book.author || null,
          publisher: book.publisher || null,
          publishDate: null,
          isbn: book.isbn || null,
          cover: null,
          language: book.language || 'zh',
          pages: null,
          description: null,
          keywords: [],
          readingStatus: book.status,
          readingMediums: [],
          readingProgress: book.progress > 0 ? `${book.progress}%` : null,
          whyRead: null,
        })
        success++
      } catch {
        skipped++
      }
    }

    setImportStats({ success, skipped, duplicates })
    setStep('done')

    if (success > 0) {
      const parts = [`成功导入 ${success} 本书`]
      if (duplicates > 0) parts.push(`${duplicates} 本已存在，自动跳过`)
      if (skipped > 0) parts.push(`${skipped} 本失败`)
      toast.success(parts.join(' · '))
    } else {
      toast.error(`全部 ${duplicates} 本书已存在，无需重复导入`)
    }
  }, [parsedBooks, selectedIds])

  // ── File handlers ────────────────────────────────────────

  const handleFileSelect = useCallback(
    (file: File) => {
      const ext = file.name.toLowerCase().split('.').pop()
      if (!ext || !['csv', 'xlsx', 'xls'].includes(ext)) {
        setErrorMessage(`不支持 .${ext} 格式，请上传 .csv 或 .xlsx 文件`)
        setStep('error')
        return
      }
      parseFile(file)
    },
    [parseFile],
  )

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      setIsDragging(false)
      const file = e.dataTransfer.files[0]
      if (file) handleFileSelect(file)
    },
    [handleFileSelect],
  )

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0]
      if (file) handleFileSelect(file)
      e.target.value = ''
    },
    [handleFileSelect],
  )

  const handleReset = useCallback(() => {
    setStep('upload')
    setParsedBooks([])
    setSelectedIds(new Set())
    setFileName(null)
    setErrorMessage(null)
    setDetectedFormat('unknown')
  }, [])

  // ── Derived ──────────────────────────────────────────────

  const wishlistCount = parsedBooks.filter((b) => b.status === 'wishlist').length
  const readingCount = parsedBooks.filter((b) => b.status === 'reading').length
  const finishedCount = parsedBooks.filter((b) => b.status === 'finished').length
  const selectedCount = selectedIds.size

  const formatLabel: Record<SourceFormat, string> = {
    kobo: 'Kobo 电子书',
    notion: 'Notion 书单',
    'simple-list': '书单列表',
    unknown: '未知格式',
  }

  // ── Render ────────────────────────────────────────────────

  return (
    <div className="max-w-5xl mx-auto">
      <PageHeader title="导入数据" subtitle="从 Kobo、Notion 等平台迁移你的阅读记录" />

      {/* ── Upload ───────────────────────────────────────── */}
      {(step === 'upload' || step === 'parsing') && (
        <div
          onDragOver={(e) => { e.preventDefault(); setIsDragging(true) }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={cn(
            'relative border-2 border-dashed rounded-2xl p-16 text-center cursor-pointer transition-all duration-200',
            isDragging ? 'border-accent bg-accent/5 scale-[1.01]' : 'border-border hover:border-accent/40 hover:bg-bg-secondary',
            step === 'parsing' && 'pointer-events-none opacity-60',
          )}
        >
          <input ref={fileInputRef} type="file" accept=".csv,.xlsx,.xls" onChange={handleInputChange} className="hidden" />
          {step === 'parsing' ? (
            <div className="space-y-4">
              <Loader2 size={40} className="text-accent mx-auto animate-spin" strokeWidth={1.5} />
              <div>
                <p className="text-[15px] font-medium text-text-primary">正在解析…</p>
                <p className="text-[13px] text-text-tertiary mt-1">{fileName}</p>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-accent/5 text-accent">
                <Upload size={24} strokeWidth={1.5} />
              </div>
              <div>
                <p className="text-[15px] font-medium text-text-primary">拖拽文件到此处或点击上传</p>
                <p className="text-[13px] text-text-tertiary mt-1">支持 .csv / .xlsx · 自动识别 Kobo、Notion 等格式</p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── Error ─────────────────────────────────────────── */}
      {step === 'error' && (
        <div className="space-y-4">
          <div className="flex items-start gap-3 p-5 rounded-xl bg-danger/5 border border-danger/20">
            <AlertCircle size={20} className="text-danger shrink-0 mt-0.5" />
            <div className="flex-1 min-w-0">
              <p className="text-[14px] font-medium text-danger">解析失败</p>
              <p className="text-[13px] text-text-secondary mt-1 whitespace-pre-wrap">{errorMessage}</p>
            </div>
            <button onClick={handleReset} className="shrink-0 p-1 rounded-lg text-text-tertiary hover:text-text-secondary transition-colors">
              <X size={16} />
            </button>
          </div>
          <button onClick={handleReset} className="px-4 py-2 rounded-lg border border-border text-[13px] font-medium text-text-secondary hover:bg-bg-secondary transition-colors">
            重新上传
          </button>
        </div>
      )}

      {/* ── Preview ───────────────────────────────────────── */}
      {step === 'preview' && (
        <div className="space-y-6">
          {/* Summary + batch actions */}
          <div className="flex items-center justify-between p-5 rounded-xl bg-bg-secondary">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-success/10">
                <Check size={20} className="text-success" />
              </div>
              <div>
                <p className="text-[14px] font-semibold text-text-primary">解析完成 · {fileName}</p>
                <p className="text-[13px] text-text-secondary mt-0.5">
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-white text-[11px] font-medium mr-1.5">
                    {detectedFormat === 'kobo' ? <FileSpreadsheet size={11} /> : <FileText size={11} />}
                    {formatLabel[detectedFormat]}
                  </span>
                  {parsedBooks.length} 本书 · 想看 {wishlistCount} · 在读 {readingCount} · 已读 {finishedCount}
                </p>
              </div>
            </div>
            <button onClick={handleReset} className="px-3 py-1.5 rounded-lg text-[12px] font-medium text-text-secondary hover:bg-white border border-transparent hover:border-border transition-colors">
              重新上传
            </button>
          </div>

          {/* Batch status changer */}
          <div className="flex items-center gap-2 text-[12px] text-text-tertiary">
            <span>全部设为：</span>
            {READING_STATUSES.map((s) => (
              <button
                key={s}
                onClick={() => batchSetStatus(s)}
                className={cn(
                  'px-2.5 py-1 rounded-md font-medium transition-colors border',
                  s === 'wishlist' && 'text-blue-700 border-blue-200 hover:bg-blue-50',
                  s === 'reading' && 'text-amber-700 border-amber-200 hover:bg-amber-50',
                  s === 'finished' && 'text-green-700 border-green-200 hover:bg-green-50',
                )}
              >
                {READING_STATUS_LABELS[s]}
              </button>
            ))}
          </div>

          {/* Table */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Table size={15} className="text-text-tertiary" />
              <span className="text-[13px] font-medium text-text-secondary">
                {parsedBooks.length > 10 ? `全部 ${parsedBooks.length} 条` : `共 ${parsedBooks.length} 条`}
              </span>
              <span className="text-[12px] text-text-tertiary ml-2">
                已选 {selectedCount} / {parsedBooks.length}
              </span>
            </div>

            <div className="rounded-xl border border-border overflow-hidden">
              <div className="max-h-[60vh] overflow-y-auto">
                <table className="w-full text-left text-[13px]">
                  <thead className="sticky top-0 bg-bg-secondary z-10">
                    <tr className="border-b border-border">
                      <th className="px-3 py-2.5 w-10">
                        <button onClick={toggleSelectAll} className="text-text-tertiary hover:text-accent transition-colors">
                          {selectedIds.size === parsedBooks.length ? (
                            <SquareCheck size={15} className="text-accent" />
                          ) : (
                            <Square size={15} />
                          )}
                        </button>
                      </th>
                      <th className="px-3 py-2.5 font-medium text-text-secondary">书名</th>
                      <th className="px-3 py-2.5 font-medium text-text-secondary w-32">作者</th>
                      <th className="px-3 py-2.5 font-medium text-text-secondary w-16 text-center">进度</th>
                      <th className="px-3 py-2.5 font-medium text-text-secondary w-24 text-center">状态 <span className="text-text-tertiary font-normal text-[11px]">点击切换</span></th>
                      <th className="px-3 py-2.5 font-medium text-text-secondary w-28">出版社</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-light">
                    {parsedBooks.map((book) => (
                      <tr key={book.id} className="hover:bg-bg-secondary/50 transition-colors">
                        <td className="px-3 py-2">
                          <button
                            onClick={() => toggleSelectOne(book.id)}
                            className="text-text-tertiary hover:text-accent transition-colors"
                          >
                            {selectedIds.has(book.id) ? (
                              <SquareCheck size={15} className="text-accent" />
                            ) : (
                              <Square size={15} />
                            )}
                          </button>
                        </td>
                        <td className="px-3 py-2 text-text-primary font-medium truncate max-w-80">
                          {book.title}
                        </td>
                        <td className="px-3 py-2 text-text-secondary truncate max-w-32">
                          {book.author || '—'}
                        </td>
                        <td className="px-3 py-2 text-text-secondary tabular-nums text-center">
                          {book.progress > 0 ? `${book.progress}%` : '—'}
                        </td>
                        <td className="px-3 py-2 text-center">
                          <button
                            onClick={() => cycleStatus(book.id)}
                            className={cn(
                              'inline-flex px-2 py-0.5 rounded-md text-[11px] font-medium whitespace-nowrap cursor-pointer hover:opacity-80 transition-opacity',
                              book.status === 'wishlist' && 'bg-blue-50 text-blue-700',
                              book.status === 'reading' && 'bg-amber-50 text-amber-700',
                              book.status === 'finished' && 'bg-green-50 text-green-700',
                            )}
                            title="点击切换状态"
                          >
                            {READING_STATUS_LABELS[book.status]}
                          </button>
                        </td>
                        <td className="px-3 py-2 text-text-tertiary truncate max-w-28 text-[12px]">
                          {book.publisher || '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Import button */}
          <button
            onClick={handleImport}
            disabled={selectedCount === 0}
            className={cn(
              'flex items-center gap-2 px-5 py-2.5 rounded-lg text-[14px] font-semibold transition-colors',
              selectedCount > 0
                ? 'bg-accent text-white hover:bg-accent-hover'
                : 'bg-accent/40 text-white/60 cursor-not-allowed',
            )}
          >
            <Check size={16} />
            确认导入 {selectedCount} 本书
          </button>
        </div>
      )}

      {/* ── Importing ──────────────────────────────────────── */}
      {step === 'importing' && (
        <div className="text-center py-20 space-y-4">
          <Loader2 size={40} className="text-accent mx-auto animate-spin" strokeWidth={1.5} />
          <p className="text-[15px] font-medium text-text-primary">正在导入 {selectedCount} 本书…</p>
          <p className="text-[13px] text-text-tertiary">正在检查重复并导入，请勿关闭页面</p>
        </div>
      )}

      {/* ── Done ───────────────────────────────────────────── */}
      {step === 'done' && (
        <div className="space-y-6">
          <div className="flex items-center gap-3 p-5 rounded-xl bg-success/5 border border-success/20">
            <Check size={20} className="text-success shrink-0" />
            <div>
              <p className="text-[14px] font-medium text-success">导入完成</p>
              <p className="text-[13px] text-text-secondary mt-0.5">
                成功导入 {importStats.success} 本书
                {importStats.duplicates > 0 && `，${importStats.duplicates} 本已存在自动跳过`}
                {importStats.skipped > 0 && `，${importStats.skipped} 本失败`}
              </p>
            </div>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => navigate('/all')}
              className="px-4 py-2 rounded-lg bg-accent text-white text-[13px] font-medium hover:bg-accent-hover transition-colors"
            >
              查看全部书籍
            </button>
            <button
              onClick={handleReset}
              className="px-4 py-2 rounded-lg border border-border text-[13px] font-medium text-text-secondary hover:bg-bg-secondary transition-colors"
            >
              导入更多
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
