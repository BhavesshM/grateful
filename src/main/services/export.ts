import { asc, eq } from 'drizzle-orm'
import { dialog } from 'electron'
import { writeFile } from 'node:fs/promises'
import type { ExportFormat } from '../../shared/types'
import { getDb } from '../db/client'
import { entries, gratitudeLines } from '../db/schema'
import { todayLocalDate } from './dates'

export async function exportJournal(format: ExportFormat): Promise<string | null> {
  if (format === 'pdf') {
    throw new Error('PDF export not implemented in MVP — use markdown or txt')
  }
  if (format !== 'markdown' && format !== 'txt') {
    throw new Error(`Invalid export format: ${String(format)}`)
  }

  const ext = format === 'markdown' ? 'md' : 'txt'
  const defaultPath = `grateful-${todayLocalDate()}.${ext}`

  const result = await dialog.showSaveDialog({
    defaultPath,
    filters: [{ name: format === 'markdown' ? 'Markdown' : 'Plain Text', extensions: [ext] }],
  })
  if (result.canceled || !result.filePath) return null

  const contents = format === 'markdown' ? renderMarkdown() : renderText()
  await writeFile(result.filePath, contents, 'utf8')
  return result.filePath
}

function renderMarkdown(): string {
  const db = getDb()
  const all = db.select().from(entries).orderBy(asc(entries.entryDate)).all()
  const parts: string[] = ['# Grateful Journal', '']

  for (const e of all) {
    parts.push(`## ${e.entryDate}`)
    if (e.mood) parts.push(`*Mood: ${e.mood}*`)
    parts.push('')
    if (e.format === 'freeform' && e.body.trim().length > 0) {
      parts.push(e.body.trim())
    } else {
      const lines = db
        .select({ position: gratitudeLines.position, text: gratitudeLines.text })
        .from(gratitudeLines)
        .where(eqEntry(e.id))
        .orderBy(asc(gratitudeLines.position))
        .all()
      for (const line of lines) {
        if (line.text.trim().length > 0) parts.push(`${line.position}. ${line.text.trim()}`)
      }
    }
    parts.push('')
  }
  return parts.join('\n')
}

function renderText(): string {
  const db = getDb()
  const all = db.select().from(entries).orderBy(asc(entries.entryDate)).all()
  const parts: string[] = []

  for (const e of all) {
    parts.push(e.entryDate)
    parts.push('-'.repeat(e.entryDate.length))
    if (e.mood) parts.push(`Mood: ${e.mood}`)
    if (e.format === 'freeform' && e.body.trim().length > 0) {
      parts.push(e.body.trim())
    } else {
      const lines = db
        .select({ position: gratitudeLines.position, text: gratitudeLines.text })
        .from(gratitudeLines)
        .where(eqEntry(e.id))
        .orderBy(asc(gratitudeLines.position))
        .all()
      for (const line of lines) {
        if (line.text.trim().length > 0) parts.push(`  ${line.position}. ${line.text.trim()}`)
      }
    }
    parts.push('')
  }
  return parts.join('\n')
}

function eqEntry(id: string) {
  return eq(gratitudeLines.entryId, id)
}
