import { format, parseISO, subDays } from 'date-fns'

// All date math here is LOCAL time. "Today" for a user in Tokyo at 11pm and
// "today" for a user in NYC at 11pm are different YYYY-MM-DD strings. Never
// convert to UTC before formatting — an entry saved at 11:59pm must land on
// the day the user thinks they're in.

export function todayLocalDate(now: Date = new Date()): string {
  return format(now, 'yyyy-MM-dd')
}

export function yesterdayLocalDate(now: Date = new Date()): string {
  return format(subDays(now, 1), 'yyyy-MM-dd')
}

export function subDaysLocal(dateStr: string, n: number): string {
  return format(subDays(parseISO(dateStr), n), 'yyyy-MM-dd')
}

// Positive when `later` is after `earlier`. Both must be 'YYYY-MM-DD'.
export function daysBetween(earlier: string, later: string): number {
  const a = parseISO(earlier).getTime()
  const b = parseISO(later).getTime()
  return Math.round((b - a) / (24 * 60 * 60 * 1000))
}

export function nowIso(now: Date = new Date()): string {
  return now.toISOString()
}
