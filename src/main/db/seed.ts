import { randomUUID } from 'node:crypto'
import { eq, sql } from 'drizzle-orm'
import { getDb } from './client'
import { prompts, settings } from './schema'
import { PROMPT_SEED } from './seed-data'

export function seedIfEmpty(): void {
  const db = getDb()

  const existingSettings = db.select().from(settings).where(eq(settings.id, 1)).all()
  if (existingSettings.length === 0) {
    db.insert(settings).values({ id: 1 }).run()
  }

  if (countPrompts() === 0) {
    db.insert(prompts)
      .values(PROMPT_SEED.map((text) => ({ id: randomUUID(), text })))
      .run()
  }
}

// $count in Drizzle is Promise-based; for better-sqlite3 we need a sync count.
export function countPrompts(): number {
  const row = getDb()
    .select({ n: sql<number>`count(*)` })
    .from(prompts)
    .get()
  return row?.n ?? 0
}
