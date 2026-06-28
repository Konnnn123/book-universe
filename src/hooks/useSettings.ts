import { settingsRepository } from '@/db/settingsRepository'
import { useAppState, useAppDispatch } from '@/store/AppContext'
import type { AppSettings } from '@/types/settings'

export function useSettings() {
  const { settings } = useAppState()
  const dispatch = useAppDispatch()

  const updateSettings = async (data: Partial<AppSettings>) => {
    const updated = await settingsRepository.update(data)
    dispatch({ type: 'SET_SETTINGS', payload: updated })
    return updated
  }

  return { settings, updateSettings }
}
