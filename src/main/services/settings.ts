import { eq } from 'drizzle-orm'
import type { Settings, SettingsInput } from '../../shared/types'
import { getDb } from '../db/client'
import { settings } from '../db/schema'

export async function getSettings(): Promise<Settings> {
  const row = getDb().select().from(settings).where(eq(settings.id, 1)).get()
  if (!row) throw new Error('Settings row missing — seed did not run')
  // Drizzle returns id as number; enforce the literal-1 type at the boundary.
  return { ...row, id: 1 as const }
}

export async function updateSettings(input: SettingsInput): Promise<Settings> {
  validate(input)
  const patch: Partial<Omit<Settings, 'id'>> = {}
  if (input.reminderEnabled !== undefined) patch.reminderEnabled = input.reminderEnabled
  if (input.reminderTime !== undefined) patch.reminderTime = input.reminderTime
  if (input.graceDayEnabled !== undefined) patch.graceDayEnabled = input.graceDayEnabled
  if (input.defaultFormat !== undefined) patch.defaultFormat = input.defaultFormat
  if (input.theme !== undefined) patch.theme = input.theme

  if (Object.keys(patch).length > 0) {
    getDb().update(settings).set(patch).where(eq(settings.id, 1)).run()
  }
  return getSettings()
}

function validate(input: SettingsInput): void {
  if (input.theme !== undefined && input.theme !== 'dark' && input.theme !== 'light') {
    throw new Error(`Invalid theme: ${String(input.theme)}`)
  }
  if (
    input.defaultFormat !== undefined &&
    input.defaultFormat !== 'gratitude' &&
    input.defaultFormat !== 'freeform'
  ) {
    throw new Error(`Invalid defaultFormat: ${String(input.defaultFormat)}`)
  }
  if (input.reminderTime !== undefined && !/^([01]\d|2[0-3]):[0-5]\d$/.test(input.reminderTime)) {
    throw new Error(`Invalid reminderTime: ${input.reminderTime}`)
  }
}
