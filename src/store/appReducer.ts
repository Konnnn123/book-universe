import type { AppState, AppAction } from './types'

export function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'SET_DB_READY':
      return { ...state, isDbReady: action.payload }
    case 'SET_SETTINGS':
      return { ...state, settings: action.payload }
    case 'UPDATE_SETTINGS':
      return { ...state, settings: { ...state.settings, ...action.payload } }
    case 'REFRESH':
      return { ...state, refreshKey: state.refreshKey + 1 }
    default:
      return state
  }
}
