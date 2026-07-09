import Database from 'better-sqlite3'
import { drizzle, type BetterSQLite3Database } from 'drizzle-orm/better-sqlite3'
import { migrate } from 'drizzle-orm/better-sqlite3/migrator'
import { app } from 'electron'
import { join } from 'node:path'
import * as schema from './schema'

type Db = BetterSQLite3Database<typeof schema>

let _db: Db | null = null
let _dbPath: string | null = null

export function getDb(): Db {
  if (!_db) throw new Error('DB not initialized — call initDb() first')
  return _db
}

export function getDbPath(): string {
  if (!_dbPath) throw new Error('DB not initialized — call initDb() first')
  return _dbPath
}

export function initDb(): void {
  _dbPath = join(app.getPath('userData'), 'journal.db')
  const sqlite = new Database(_dbPath)
  sqlite.pragma('journal_mode = WAL')
  sqlite.pragma('foreign_keys = ON')
  _db = drizzle(sqlite, { schema, casing: 'snake_case' })
  migrate(_db, { migrationsFolder: getMigrationsDir() })
}

// In dev, migrations live in the source tree (relative to compiled main).
// In packaged builds, Phase 9 will ship them via electron-builder extraResources.
function getMigrationsDir(): string {
  return app.isPackaged
    ? join(process.resourcesPath, 'migrations')
    : join(__dirname, '../../src/main/db/migrations')
}
