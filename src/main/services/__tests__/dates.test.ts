import { describe, expect, it } from 'vitest'
import { daysBetween, subDaysLocal, todayLocalDate, yesterdayLocalDate } from '../dates'

describe('dates helpers', () => {
  it('todayLocalDate formats to YYYY-MM-DD in local time', () => {
    // 2026-07-09 at 23:59:59 local — must still be "2026-07-09", not UTC-shifted.
    const nearMidnight = new Date(2026, 6, 9, 23, 59, 59)
    expect(todayLocalDate(nearMidnight)).toBe('2026-07-09')
  })

  it('todayLocalDate at 00:00:01 local is still the same date', () => {
    const startOfDay = new Date(2026, 6, 9, 0, 0, 1)
    expect(todayLocalDate(startOfDay)).toBe('2026-07-09')
  })

  it('yesterdayLocalDate is one calendar day behind', () => {
    const noon = new Date(2026, 6, 9, 12, 0, 0)
    expect(yesterdayLocalDate(noon)).toBe('2026-07-08')
  })

  it('yesterdayLocalDate crosses month boundaries', () => {
    const firstOfMonth = new Date(2026, 6, 1, 12, 0, 0)
    expect(yesterdayLocalDate(firstOfMonth)).toBe('2026-06-30')
  })

  it('subDaysLocal steps back N days', () => {
    expect(subDaysLocal('2026-07-09', 3)).toBe('2026-07-06')
    expect(subDaysLocal('2026-01-02', 5)).toBe('2025-12-28')
  })

  it('daysBetween counts calendar days', () => {
    expect(daysBetween('2026-07-09', '2026-07-09')).toBe(0)
    expect(daysBetween('2026-07-09', '2026-07-10')).toBe(1)
    expect(daysBetween('2026-07-10', '2026-07-09')).toBe(-1)
    expect(daysBetween('2026-06-30', '2026-07-01')).toBe(1)
  })
})
