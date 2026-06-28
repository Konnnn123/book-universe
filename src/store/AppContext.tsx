import { createContext, useContext, useReducer, useEffect, type ReactNode } from 'react'
import { appReducer } from './appReducer'
import { getDb } from '@/db'
import { settingsRepository } from '@/db/settingsRepository'
import { DEFAULT_SETTINGS } from '@/types/settings'
import type { AppState, AppAction } from './types'

const initialState: AppState = {
  settings: DEFAULT_SETTINGS,
  isDbReady: false,
  refreshKey: 0,
}

const AppStateContext = createContext<AppState>(initialState)
const AppDispatchContext = createContext<React.Dispatch<AppAction>>(() => {})

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState)

  useEffect(() => {
    async function init() {
      try {
        await getDb()
        dispatch({ type: 'SET_DB_READY', payload: true })

        const settings = await settingsRepository.get()
        dispatch({ type: 'SET_SETTINGS', payload: settings })

        // Auto-fix: books with 100% progress → finished + Japanese language fix
        const { bookRepository } = await import('@/db/repository')
        await Promise.all([
          bookRepository.autoFixFinished(),
          bookRepository.autoFixJapaneseLanguage(),
        ])
      } catch (err) {
        console.error('Failed to initialize database:', err)
      }
    }
    init()
  }, [])

  return (
    <AppStateContext.Provider value={state}>
      <AppDispatchContext.Provider value={dispatch}>
        {children}
      </AppDispatchContext.Provider>
    </AppStateContext.Provider>
  )
}

export function useAppState() {
  return useContext(AppStateContext)
}

export function useAppDispatch() {
  return useContext(AppDispatchContext)
}
