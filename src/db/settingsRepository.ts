import { eq } from 'drizzle-orm'
import { getDb, schema } from './index'
import type { AppSettings } from '@/types/settings'
import { DEFAULT_SETTINGS } from '@/types/settings'

const { settings: settingsTable } = schema

export const settingsRepository = {
  async get(): Promise<AppSettings> {
    const db = await getDb()
    const result = await db
      .select()
      .from(settingsTable)
      .where(eq(settingsTable.id, 'app-settings'))
      .limit(1)

    const row = result[0]
    if (!row) return { ...DEFAULT_SETTINGS }

    return {
      aiProvider: (row.aiProvider as AppSettings['aiProvider']) ?? DEFAULT_SETTINGS.aiProvider,
      aiApiKey: row.aiApiKey ?? DEFAULT_SETTINGS.aiApiKey,
      aiModel: row.aiModel ?? DEFAULT_SETTINGS.aiModel,
      coverServiceEnabled: row.coverServiceEnabled ?? DEFAULT_SETTINGS.coverServiceEnabled,
      language: row.language ?? DEFAULT_SETTINGS.language,
    }
  },

  async update(data: Partial<AppSettings>): Promise<AppSettings> {
    const db = await getDb()
    await db
      .update(settingsTable)
      .set(data)
      .where(eq(settingsTable.id, 'app-settings'))
    return this.get()
  },
}
