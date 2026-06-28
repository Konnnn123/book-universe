import * as schema from './schema'

let dbInstance: Awaited<ReturnType<typeof initDb>> | null = null
let initPromise: ReturnType<typeof initDb> | null = null

async function initDb() {
  // Dynamic import so PGlite WASM doesn't block initial page render
  const [{ PGlite: Pg }, { drizzle: drzl }] = await Promise.all([
    import('@electric-sql/pglite'),
    import('drizzle-orm/pglite'),
  ])

  const pg = await Pg.create({
    dataDir: 'idb://reading-universe',
  })

  await pg.exec(`
    CREATE TABLE IF NOT EXISTS books (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      subtitle TEXT,
      author TEXT,
      publisher TEXT,
      publish_date TEXT,
      isbn TEXT,
      cover TEXT,
      language TEXT DEFAULT 'zh',
      pages INTEGER,
      description TEXT,
      keywords JSONB DEFAULT '[]',
      reading_status TEXT NOT NULL DEFAULT 'wishlist',
      reading_mediums JSONB DEFAULT '[]',
      reading_progress TEXT,
      why_read TEXT,
      added_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS similar_books (
      id TEXT PRIMARY KEY,
      book_id TEXT NOT NULL REFERENCES books(id) ON DELETE CASCADE,
      similar_title TEXT NOT NULL,
      similar_author TEXT,
      reason TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS settings (
      id TEXT PRIMARY KEY DEFAULT 'app-settings',
      ai_provider TEXT DEFAULT 'mock',
      ai_api_key TEXT,
      ai_model TEXT,
      cover_service_enabled BOOLEAN DEFAULT true,
      language TEXT DEFAULT 'zh'
    );
  `)

  await pg.exec(`
    INSERT INTO settings (id, ai_provider, cover_service_enabled, language)
    VALUES ('app-settings', 'mock', true, 'zh')
    ON CONFLICT (id) DO NOTHING;
  `)

  return drzl(pg, { schema })
}

export async function getDb() {
  if (dbInstance) return dbInstance

  // Deduplicate concurrent calls — only one init in flight
  if (!initPromise) {
    initPromise = initDb()
  }

  dbInstance = await initPromise
  return dbInstance
}

export { schema }
