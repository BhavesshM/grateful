import { and, eq, isNotNull } from 'drizzle-orm'
import { Notification } from 'electron'
import { getDb } from '../db/client'
import { entries } from '../db/schema'
import { todayLocalDate } from './dates'
import { getSettings } from './settings'

// A single running timer. Every time settings change (or a reminder fires),
// we cancel and re-arm — so there's exactly one scheduled reminder in memory.
let armedTimer: NodeJS.Timeout | null = null

export async function initReminders(): Promise<void> {
  await rearm()
}

export async function rearm(): Promise<void> {
  if (armedTimer) {
    clearTimeout(armedTimer)
    armedTimer = null
  }
  const settings = await getSettings()
  if (!settings.reminderEnabled) return

  const delayMs = msUntilNext(settings.reminderTime, new Date())
  armedTimer = setTimeout(() => {
    void fireIfNotDone()
      .catch((err) => console.error('[reminder] fire failed', err))
      .finally(() => {
        // Always re-arm for tomorrow (or whenever the next fire is).
        void rearm()
      })
  }, delayMs)
}

// Exposed for testing. Returns ms from `now` until the next occurrence of the
// given local HH:MM. If HH:MM is later today, that's it; otherwise tomorrow.
export function msUntilNext(hhmm: string, now: Date): number {
  const [h, m] = hhmm.split(':').map((n) => Number.parseInt(n, 10))
  const target = new Date(now)
  target.setHours(h, m, 0, 0)
  if (target.getTime() <= now.getTime()) {
    target.setDate(target.getDate() + 1)
  }
  return target.getTime() - now.getTime()
}

async function fireIfNotDone(): Promise<void> {
  const today = todayLocalDate()
  const row = getDb()
    .select({ id: entries.id })
    .from(entries)
    .where(and(eq(entries.entryDate, today), isNotNull(entries.completedAt)))
    .get()
  if (row) return // already completed today; stay quiet

  if (!Notification.isSupported()) return
  const n = new Notification({
    title: 'A quiet minute for today?',
    body: 'Notice one small thing you’re glad about.',
    silent: false,
  })
  n.show()
}
