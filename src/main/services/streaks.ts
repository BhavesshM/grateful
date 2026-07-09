import { and, desc, gte, isNotNull, lte, sql } from 'drizzle-orm'
import type { DayCount, HeatmapRange, Mood, Stats, StreakInfo } from '../../shared/types'
import { getDb } from '../db/client'
import { entries } from '../db/schema'
import { daysBetween, subDaysLocal, todayLocalDate } from './dates'
import { getSettings } from './settings'

// Pure. Given the completed-day list, today's local date, and the grace flag,
// derive current + longest streaks. Every branch is exercised in streaks.test.ts.
//
// Rules (04-BUILD-PLAN.md Appendix B):
// - A day counts only if its entry has completed_at.
// - Current streak walks backward from today (or yesterday if today isn't
//   completed — don't penalize before the day ends).
// - Grace day (if enabled) forgives one missed day per run; a second
//   consecutive miss breaks the run.
// - Longest streak: max run length ever, same grace rule.
export function computeStreak(
  completedDates: string[],
  today: string,
  graceEnabled: boolean,
): StreakInfo {
  const set = new Set(completedDates)

  let cursor = set.has(today) ? today : subDaysLocal(today, 1)

  let current = 0
  let graceUsed = false
  // Walk backward one calendar day at a time. Stop when we hit a miss that
  // grace can't cover. Bounded by the size of the history — no infinite loop
  // possible since every iteration either counts a completed day or uses grace,
  // and grace can only be used once.
  for (let safety = 0; safety <= completedDates.length + 1; safety++) {
    if (set.has(cursor)) {
      current += 1
      cursor = subDaysLocal(cursor, 1)
      continue
    }
    if (graceEnabled && !graceUsed) {
      graceUsed = true
      cursor = subDaysLocal(cursor, 1)
      continue
    }
    break
  }

  const longest = computeLongest(completedDates, graceEnabled)

  // graceUsed only meaningful for an actual live run; a zero streak means
  // there's nothing to protect, so surface graceUsed=false.
  return { current, longest, graceUsed: current > 0 ? graceUsed : false }
}

// Longest run: walk sorted-ascending, extend the run when the next date is
// exactly +1 day; allow one +2 gap per run when grace is enabled.
function computeLongest(completedDates: string[], graceEnabled: boolean): number {
  if (completedDates.length === 0) return 0
  const asc = [...completedDates].sort()

  let best = 1
  let run = 1
  let graceUsed = false

  for (let i = 1; i < asc.length; i++) {
    const gap = daysBetween(asc[i - 1], asc[i])
    if (gap === 1) {
      run += 1
    } else if (gap === 2 && graceEnabled && !graceUsed) {
      run += 1
      graceUsed = true
    } else {
      run = 1
      graceUsed = false
    }
    if (run > best) best = run
  }
  return best
}

export async function getStreak(): Promise<StreakInfo> {
  const db = getDb()
  const settings = await getSettings()
  const rows = db
    .select({ entryDate: entries.entryDate })
    .from(entries)
    .where(isNotNull(entries.completedAt))
    .orderBy(desc(entries.entryDate))
    .all()
  const dates = rows.map((r) => r.entryDate)
  return computeStreak(dates, todayLocalDate(), settings.graceDayEnabled)
}

export function getHeatmap(range: HeatmapRange): DayCount[] {
  const db = getDb()
  const rows = db
    .select({ entryDate: entries.entryDate })
    .from(entries)
    .where(
      and(
        isNotNull(entries.completedAt),
        gte(entries.entryDate, range.from),
        lte(entries.entryDate, range.to),
      ),
    )
    .all()
  return rows.map<DayCount>((r) => ({ date: r.entryDate, count: 1 }))
}

export async function getStats(): Promise<Stats> {
  const db = getDb()
  const streak = await getStreak()

  const totalRow = db
    .select({ n: sql<number>`count(*)` })
    .from(entries)
    .where(isNotNull(entries.completedAt))
    .get()
  const totalEntries = totalRow?.n ?? 0

  const topRow = db
    .select({ mood: entries.mood, n: sql<number>`count(*)` })
    .from(entries)
    .where(and(isNotNull(entries.completedAt), isNotNull(entries.mood)))
    .groupBy(entries.mood)
    .orderBy(sql`count(*) DESC`)
    .limit(1)
    .get()

  return {
    totalEntries,
    currentStreak: streak.current,
    longestStreak: streak.longest,
    topMood: (topRow?.mood ?? null) as Mood | null,
  }
}

