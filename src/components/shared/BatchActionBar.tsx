import { Bookmark, BookOpen, CheckCircle, X } from 'lucide-react'
import { READING_STATUS_LABELS } from '@/types/reading'
import type { ReadingStatus } from '@/types/reading'

interface BatchActionBarProps {
  count: number
  onSetStatus: (status: ReadingStatus) => void
  onClear: () => void
}

export function BatchActionBar({ count, onSetStatus, onClear }: BatchActionBarProps) {
  const actions: { status: ReadingStatus; icon: typeof Bookmark; label: string; style: string }[] = [
    {
      status: 'wishlist',
      icon: Bookmark,
      label: READING_STATUS_LABELS.wishlist,
      style: 'text-blue-700 border-blue-200 hover:bg-blue-50',
    },
    {
      status: 'reading',
      icon: BookOpen,
      label: READING_STATUS_LABELS.reading,
      style: 'text-amber-700 border-amber-200 hover:bg-amber-50',
    },
    {
      status: 'finished',
      icon: CheckCircle,
      label: READING_STATUS_LABELS.finished,
      style: 'text-green-700 border-green-200 hover:bg-green-50',
    },
  ]

  return (
    <div
      style={{
        position: 'fixed',
        bottom: 24,
        left: '50%',
        transform: 'translateX(-50%)',
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        padding: '12px 20px',
        backgroundColor: '#111827',
        borderRadius: 20,
        boxShadow: '0 8px 32px rgba(0,0,0,0.18)',
        zIndex: 50,
      }}
    >
      <span style={{ fontSize: 13, color: '#9CA3AF', marginRight: 4 }}>
        已选 {count} 本
      </span>

      {actions.map((a) => (
        <button
          key={a.status}
          onClick={() => onSetStatus(a.status)}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '8px 16px',
            borderRadius: 14,
            border: '1px solid rgba(255,255,255,0.15)',
            backgroundColor: 'transparent',
            color: '#FFFFFF',
            fontSize: 13,
            fontWeight: 500,
            cursor: 'pointer',
            whiteSpace: 'nowrap',
          }}
        >
          <a.icon size={15} />
          {a.label}
        </button>
      ))}

      <button
        onClick={onClear}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: 32,
          height: 32,
          borderRadius: 10,
          border: '1px solid rgba(255,255,255,0.15)',
          backgroundColor: 'transparent',
          color: '#9CA3AF',
          cursor: 'pointer',
          marginLeft: 4,
        }}
      >
        <X size={16} />
      </button>
    </div>
  )
}
