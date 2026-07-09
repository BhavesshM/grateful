import { asc, eq } from 'drizzle-orm'
import type { Prompt } from '../../shared/types'
import { getDb } from '../db/client'
import { prompts } from '../db/schema'
import { todayLocalDate } from './dates'

// Deterministic: same local date + same active prompt set → same prompt.
// This is exposed for testing; getDailyPrompt is the runtime entry point.
export function pickPromptIndex(dateStr: string, count: number): number {
  if (count <= 0) return 0
  let h = 0
  for (let i = 0; i < dateStr.length; i++) {
    h = (h * 31 + dateStr.charCodeAt(i)) | 0
  }
  // >>> 0 folds a possibly-negative int into a positive one before mod.
  return (h >>> 0) % count
}

export async function getDailyPrompt(): Promise<Prompt> {
  const rows = getDb()
    .select()
    .from(prompts)
    .where(eq(prompts.active, true))
    .orderBy(asc(prompts.id))
    .all()
  if (rows.length === 0) throw new Error('No active prompts — seed did not run')
  const idx = pickPromptIndex(todayLocalDate(), rows.length)
  return rows[idx]
}
