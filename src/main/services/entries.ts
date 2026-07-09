import { randomUUID } from 'node:crypto'
import { and, asc, desc, eq, like, or } from 'drizzle-orm'
import type {
  CompleteEntryResult,
  Entry,
  EntryFormat,
  EntryInput,
  EntrySummary,
  GratitudeLine,
  Mood,
} from '../../shared/types'
import { getDb } from '../db/client'
import { entries, gratitudeLines } from '../db/schema'
import { nowIso, todayLocalDate } from './dates'
import { getStreak } from './streaks'

const VALID_MOODS: readonly Mood[] = ['calm', 'grateful', 'happy', 'tired', 'anxious']
const VALID_FORMATS: readonly EntryFormat[] = ['gratitude', 'freeform']
const DEFAULT_LINE_COUNT = 3

export async function getToday(): Promise<Entry> {
  const today = todayLocalDate()
  const existing = fetchEntryByDate(today)
  if (existing) return existing
  return createEmptyEntry(today)
}

export async function getEntry(date: string): Promise<Entry | null> {
  assertDateShape(date)
  return fetchEntryByDate(date)
}

export async function listEntries(limit: number, offset: number): Promise<EntrySummary[]> {
  assertNonNegativeInt(limit, 'limit')
  assertNonNegativeInt(offset, 'offset')
  const db = getDb()
  const rows = db
    .select()
    .from(entries)
    .orderBy(desc(entries.entryDate))
    .limit(limit)
    .offset(offset)
    .all()
  return rows.map((e) => ({
    id: e.id,
    entryDate: e.entryDate,
    mood: e.mood,
    preview: previewFor(e.id, e.body),
    completedAt: e.completedAt,
  }))
}

export async function saveEntry(input: EntryInput): Promise<Entry> {
  if (!input.id) throw new Error('saveEntry: id is required')
  if (input.format !== undefined && !VALID_FORMATS.includes(input.format)) {
    throw new Error(`Invalid format: ${String(input.format)}`)
  }
  if (input.mood !== undefined && input.mood !== null && !VALID_MOODS.includes(input.mood)) {
    throw new Error(`Invalid mood: ${String(input.mood)}`)
  }
  if (input.lines !== undefined) {
    for (const line of input.lines) {
      if (typeof line.position !== 'number' || typeof line.text !== 'string') {
        throw new Error('Invalid line shape')
      }
    }
  }

  const db = getDb()
  const existing = db.select().from(entries).where(eq(entries.id, input.id)).get()
  if (!existing) throw new Error(`saveEntry: entry ${input.id} not found`)

  const patch: Partial<typeof entries.$inferInsert> = { updatedAt: nowIso() }
  if (input.format !== undefined) patch.format = input.format
  if (input.mood !== undefined) patch.mood = input.mood
  if (input.body !== undefined) patch.body = input.body

  db.transaction((tx) => {
    tx.update(entries).set(patch).where(eq(entries.id, input.id)).run()
    if (input.lines !== undefined) {
      tx.delete(gratitudeLines).where(eq(gratitudeLines.entryId, input.id)).run()
      if (input.lines.length > 0) {
        tx.insert(gratitudeLines)
          .values(
            input.lines.map((line) => ({
              id: randomUUID(),
              entryId: input.id,
              position: line.position,
              text: line.text,
            })),
          )
          .run()
      }
    }
  })

  const updated = fetchEntry(input.id)
  if (!updated) throw new Error('saveEntry: entry vanished after update')
  return updated
}

export async function completeEntry(id: string): Promise<CompleteEntryResult> {
  if (!id) throw new Error('completeEntry: id required')
  const db = getDb()
  const now = nowIso()
  const result = db
    .update(entries)
    .set({ completedAt: now, updatedAt: now })
    .where(eq(entries.id, id))
    .run()
  if (result.changes === 0) throw new Error(`completeEntry: entry ${id} not found`)
  const entry = fetchEntry(id)
  if (!entry) throw new Error('completeEntry: entry vanished')
  const streak = await getStreak()
  return { entry, streak }
}

export async function searchEntries(query: string): Promise<EntrySummary[]> {
  const q = query.trim()
  if (q.length === 0) return []
  const pattern = `%${escapeLike(q)}%`
  const db = getDb()

  // Match entries where body contains the query OR any gratitude line does.
  const rows = db
    .selectDistinct({
      id: entries.id,
      entryDate: entries.entryDate,
      mood: entries.mood,
      body: entries.body,
      completedAt: entries.completedAt,
    })
    .from(entries)
    .leftJoin(gratitudeLines, eq(gratitudeLines.entryId, entries.id))
    .where(or(like(entries.body, pattern), like(gratitudeLines.text, pattern)))
    .orderBy(desc(entries.entryDate))
    .all()

  return rows.map((r) => ({
    id: r.id,
    entryDate: r.entryDate,
    mood: r.mood,
    preview: previewFor(r.id, r.body),
    completedAt: r.completedAt,
  }))
}

// --- internals -------------------------------------------------------------

function fetchEntry(id: string): Entry | null {
  const db = getDb()
  const row = db.select().from(entries).where(eq(entries.id, id)).get()
  if (!row) return null
  const lines = db
    .select({ position: gratitudeLines.position, text: gratitudeLines.text })
    .from(gratitudeLines)
    .where(eq(gratitudeLines.entryId, row.id))
    .orderBy(asc(gratitudeLines.position))
    .all()
  return { ...row, lines }
}

function fetchEntryByDate(date: string): Entry | null {
  const row = getDb().select().from(entries).where(eq(entries.entryDate, date)).get()
  return row ? fetchEntry(row.id) : null
}

function createEmptyEntry(date: string): Entry {
  const db = getDb()
  const now = nowIso()
  const id = randomUUID()
  const lines: GratitudeLine[] = Array.from({ length: DEFAULT_LINE_COUNT }, (_, i) => ({
    position: i + 1,
    text: '',
  }))

  db.transaction((tx) => {
    tx.insert(entries)
      .values({
        id,
        entryDate: date,
        format: 'gratitude',
        mood: null,
        body: '',
        createdAt: now,
        updatedAt: now,
        completedAt: null,
      })
      .run()
    tx.insert(gratitudeLines)
      .values(lines.map((l) => ({ id: randomUUID(), entryId: id, position: l.position, text: l.text })))
      .run()
  })

  const created = fetchEntry(id)
  if (!created) throw new Error('createEmptyEntry: entry vanished after insert')
  return created
}

function previewFor(entryId: string, body: string): string {
  if (body.trim().length > 0) return body.trim().slice(0, 140)
  const firstLine = getDb()
    .select({ text: gratitudeLines.text })
    .from(gratitudeLines)
    .where(and(eq(gratitudeLines.entryId, entryId)))
    .orderBy(asc(gratitudeLines.position))
    .all()
    .map((r) => r.text.trim())
    .find((t) => t.length > 0)
  return firstLine ? firstLine.slice(0, 140) : ''
}

function escapeLike(s: string): string {
  return s.replace(/[\\%_]/g, (m) => `\\${m}`)
}

function assertDateShape(date: string): void {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    throw new Error(`Invalid date: ${date}`)
  }
}

function assertNonNegativeInt(n: number, name: string): void {
  if (!Number.isInteger(n) || n < 0) {
    throw new Error(`${name} must be a non-negative integer, got ${n}`)
  }
}
