import type { AppSettings } from '@/types/settings'

export interface AppState {
  settings: AppSettings
  isDbReady: boolean
  refreshKey: number
}

export type AppAction =
  | { type: 'SET_DB_READY'; payload: boolean }
  | { type: 'SET_SETTINGS'; payload: AppSettings }
  | { type: 'UPDATE_SETTINGS'; payload: Partial<AppSettings> }
  | { type: 'REFRESH' }
