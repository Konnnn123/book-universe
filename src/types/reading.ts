export type ReadingStatus = 'wishlist' | 'reading' | 'finished'

export const READING_STATUSES: ReadingStatus[] = ['wishlist', 'reading', 'finished']

export const READING_STATUS_LABELS: Record<ReadingStatus, string> = {
  wishlist: '想看',
  reading: '正在阅读',
  finished: '已完成',
}

export type ReadingMedium =
  | '纸质书'
  | 'Kindle'
  | '微信读书'
  | 'PDF'
  | 'EPUB'
  | '网页'
  | '其它'

export const READING_MEDIUMS: ReadingMedium[] = [
  '纸质书',
  'Kindle',
  '微信读书',
  'PDF',
  'EPUB',
  '网页',
  '其它',
]
