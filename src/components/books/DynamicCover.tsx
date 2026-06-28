import { cn } from '@/lib/utils'

// ── Deterministic hash ──────────────────────────────────────

function hashString(s: string): number {
  let h = 0
  for (let i = 0; i < s.length; i++) {
    h = (Math.imul(31, h) + s.charCodeAt(i)) | 0
  }
  return Math.abs(h)
}

// ── Color Palettes (6) ──────────────────────────────────────

type Palette = { bg: string; accent: string; fg: string; surface: string }

const PALETTES: Palette[] = [
  { bg: '#E8D5C4', accent: '#C27A5D', fg: '#FFFFFF', surface: '#D4BBA5' },
  { bg: '#DDE0DF', accent: '#C4943A', fg: '#2C2C2C', surface: '#CFD2D1' },
  { bg: '#3D5A5C', accent: '#E8D5B7', fg: '#F5F0E8', surface: '#4E6B6D' },
  { bg: '#D4B5B5', accent: '#4A3040', fg: '#F0E8E8', surface: '#C4A0A0' },
  { bg: '#C0CBD4', accent: '#3A5070', fg: '#FFFFFF', surface: '#ADC0D0' },
  { bg: '#C8CCB4', accent: '#5A5E3A', fg: '#F5F3EB', surface: '#B8BCA0' },
]

// ── Typography helpers ──────────────────────────────────────

function shortTitle(title: string): string {
  const clean = title
    .replace(/[（(].*?[）)]/g, '')
    .replace(/【.*?】/g, '')
    .replace(/〔.*?〕/g, '')
    .trim()
  if (clean.length <= 12) return clean
  return clean.slice(0, 10) + '…'
}

function shortAuthor(author: string): string {
  const parts = author.split(/[·\s,，]+/)
  const last = parts[parts.length - 1] || author
  if (last.length <= 8) return last
  return last.slice(0, 6) + '…'
}

function isLatin(text: string): boolean {
  return /^[A-Za-zÀ-ÿ0-9\s]+$/.test(text)
}

// ── Layout 0: Diagonal Split ────────────────────────────────

function LayoutDiagonal(props: { title: string; author: string; p: Palette }) {
  const { title, author, p: c } = props
  return (
    <div className="absolute inset-0 overflow-hidden" style={{ background: c.bg }}>
      <svg className="absolute inset-0 w-full h-full" preserveAspectRatio="none">
        <polygon points="0,0 100,0 0,100" fill={c.accent} opacity={0.6} />
        <polygon points="100,0 100,70 30,100 100,100" fill={c.accent} opacity={0.3} />
      </svg>
      <div className="absolute bottom-5 left-5 right-5">
        <p
          className={cn('font-bold leading-tight tracking-tight', isLatin(title) ? 'text-[18px]' : 'text-[16px]')}
          style={{ color: c.fg }}
        >
          {shortTitle(title)}
        </p>
        {author && (
          <p className="text-[11px] font-medium mt-1 opacity-70 tracking-wide" style={{ color: c.fg }}>
            {shortAuthor(author)}
          </p>
        )}
      </div>
    </div>
  )
}

// ── Layout 1: Quarter Circle ────────────────────────────────

function LayoutQuarter(props: { title: string; author: string; p: Palette }) {
  const { title, author, p: c } = props
  return (
    <div className="absolute inset-0 overflow-hidden" style={{ background: c.bg }}>
      <svg className="absolute inset-0 w-full h-full" preserveAspectRatio="none">
        <path d="M 0 100 A 100 80 0 0 0 100 20 L 100 100 Z" fill={c.accent} opacity={0.55} />
        <circle cx="82" cy="70" r="6" fill={c.accent} opacity={0.25} />
      </svg>
      <div className="absolute top-5 left-5 right-12">
        <p
          className={cn('font-bold leading-tight tracking-tight', isLatin(title) ? 'text-[20px]' : 'text-[17px]')}
          style={{ color: c.fg }}
        >
          {shortTitle(title)}
        </p>
      </div>
      {author && (
        <div className="absolute bottom-4 right-4">
          <p className="text-[10px] font-medium tracking-wider opacity-60" style={{ color: c.fg }}>
            {shortAuthor(author)}
          </p>
        </div>
      )}
    </div>
  )
}

// ── Layout 2: Horizontal Bands ──────────────────────────────

function LayoutBands(props: { title: string; author: string; p: Palette }) {
  const { title, author, p: c } = props
  const bandTop = 22 + (hashString(title) % 15)
  const bandMid = 55 + (hashString(title + 'x') % 15)

  return (
    <div className="absolute inset-0 overflow-hidden" style={{ background: c.bg }}>
      <div
        className="absolute left-0 right-0"
        style={{ top: `${bandTop}%`, height: '3%', background: c.accent, opacity: 0.6 }}
      />
      <div
        className="absolute left-0 right-0"
        style={{ top: `${bandMid}%`, height: '2%', background: c.accent, opacity: 0.35 }}
      />
      <div
        className="absolute left-4 right-4"
        style={{ top: `${bandTop + 5}%`, background: c.surface, opacity: 0.5 }}
      >
        <div className="px-3 py-2.5">
          <p
            className={cn('font-bold leading-tight tracking-tight', isLatin(title) ? 'text-[17px]' : 'text-[15px]')}
            style={{ color: c.fg }}
          >
            {shortTitle(title)}
          </p>
          {author && (
            <p className="text-[10px] mt-1 font-medium tracking-wider opacity-60" style={{ color: c.fg }}>
              {shortAuthor(author)}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}

// ── Layout 3: Minimal Frame ─────────────────────────────────

function LayoutFrame(props: { title: string; author: string; p: Palette }) {
  const { title, author, p: c } = props
  const inset = 8

  return (
    <div className="absolute inset-0 overflow-hidden flex items-center justify-center" style={{ background: c.bg }}>
      <div
        className="absolute rounded-sm"
        style={{ top: inset, left: inset, right: inset, bottom: inset, border: `2px solid ${c.accent}`, opacity: 0.5 }}
      />
      <div
        className="absolute left-0 right-0 mx-3 h-px opacity-40"
        style={{ top: inset + 12, background: c.accent }}
      />
      <div className="text-center px-6">
        <p
          className={cn('font-bold leading-tight tracking-tight', isLatin(title) ? 'text-[17px]' : 'text-[15px]')}
          style={{ color: c.fg }}
        >
          {shortTitle(title)}
        </p>
        {author && (
          <p className="text-[10px] mt-2 font-medium tracking-widest opacity-50 uppercase" style={{ color: c.fg }}>
            {shortAuthor(author)}
          </p>
        )}
      </div>
    </div>
  )
}

// ── Main Component ──────────────────────────────────────────

interface DynamicCoverProps {
  title: string
  author?: string
  className?: string
}

const LAYOUTS = [LayoutDiagonal, LayoutQuarter, LayoutBands, LayoutFrame]

export function DynamicCover({ title, author, className }: DynamicCoverProps) {
  const seed = hashString(`${title}|${author ?? ''}`)

  const palette = PALETTES[seed % PALETTES.length]
  const LayoutComp = LAYOUTS[(seed >> 4) % LAYOUTS.length]

  return (
    <div
      className={cn(
        'relative aspect-[2/3] w-full rounded-xl overflow-hidden select-none shadow-sm',
        className,
      )}
    >
      <LayoutComp title={title} author={author ?? ''} p={palette} />
    </div>
  )
}
