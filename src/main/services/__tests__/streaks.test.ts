import { describe, expect, it } from 'vitest'
import { computeStreak } from '../streaks'

// All tests use fixed date strings — never new Date() inside the algo.
// "today" is always 2026-07-09 for these tests.
const TODAY = '2026-07-09'

describe('computeStreak — current streak', () => {
  it('returns 0 for empty history', () => {
    const s = computeStreak([], TODAY, true)
    expect(s.current).toBe(0)
    expect(s.longest).toBe(0)
    expect(s.graceUsed).toBe(false)
  })

  it('counts today when completed', () => {
    const s = computeStreak([TODAY], TODAY, false)
    expect(s.current).toBe(1)
    expect(s.graceUsed).toBe(false)
  })

  it("does not penalize before today is done (yesterday-only run stays alive)", () => {
    // Yesterday completed, today not yet. Streak should be 1, not 0.
    const s = computeStreak(['2026-07-08'], TODAY, false)
    expect(s.current).toBe(1)
  })

  it('three consecutive days ending today', () => {
    const s = computeStreak(['2026-07-07', '2026-07-08', '2026-07-09'], TODAY, false)
    expect(s.current).toBe(3)
    expect(s.graceUsed).toBe(false)
  })

  it('three consecutive ending yesterday (today not done) → still 3', () => {
    const s = computeStreak(['2026-07-06', '2026-07-07', '2026-07-08'], TODAY, false)
    expect(s.current).toBe(3)
  })

  it('gap without grace breaks the streak', () => {
    // 07-05, 07-06 done; 07-07 missed; 07-08, 07-09 done.
    // From today (done) → yesterday (done) → 07-07 (miss, no grace) → break.
    const s = computeStreak(
      ['2026-07-05', '2026-07-06', '2026-07-08', '2026-07-09'],
      TODAY,
      false,
    )
    expect(s.current).toBe(2)
  })

  it('single-day gap with grace enabled keeps the streak alive', () => {
    // Same history as above, grace ON. 07-07 miss is forgiven.
    const s = computeStreak(
      ['2026-07-05', '2026-07-06', '2026-07-08', '2026-07-09'],
      TODAY,
      true,
    )
    expect(s.current).toBe(4)
    expect(s.graceUsed).toBe(true)
  })

  it('two consecutive missed days break the streak even with grace', () => {
    // 07-05, 07-06 done; 07-07, 07-08 missed; 07-09 done.
    // Walk: today (done) → 07-08 (miss, grace used) → 07-07 (miss, no grace left) → break.
    const s = computeStreak(['2026-07-05', '2026-07-06', '2026-07-09'], TODAY, true)
    expect(s.current).toBe(1)
    expect(s.graceUsed).toBe(true)
  })

  it('today missing and yesterday missing → streak zero', () => {
    // Nothing on today, nothing on yesterday, but 07-07 completed.
    // Cursor starts at yesterday (07-08, miss) — with grace off, break immediately.
    const s = computeStreak(['2026-07-07'], TODAY, false)
    expect(s.current).toBe(0)
  })

  it('today missing, yesterday missing, but grace covers yesterday → 1', () => {
    // Cursor at yesterday (07-08, miss) → grace covers → cursor 07-07 (done) → +1 → 07-06 miss → break.
    const s = computeStreak(['2026-07-07'], TODAY, true)
    expect(s.current).toBe(1)
    expect(s.graceUsed).toBe(true)
  })
})

describe('computeStreak — longest streak', () => {
  it('longest matches current when the run is the only one', () => {
    const s = computeStreak(['2026-07-07', '2026-07-08', '2026-07-09'], TODAY, false)
    expect(s.longest).toBe(3)
  })

  it('longest is max over history when there is an older, longer run', () => {
    // Old run of 5 in June, current run of 2 in July, no grace.
    const s = computeStreak(
      [
        '2026-06-01',
        '2026-06-02',
        '2026-06-03',
        '2026-06-04',
        '2026-06-05',
        '2026-07-08',
        '2026-07-09',
      ],
      TODAY,
      false,
    )
    expect(s.current).toBe(2)
    expect(s.longest).toBe(5)
  })

  it('longest counts a grace-covered gap when grace is enabled', () => {
    // 07-01 through 07-04 done, 07-05 missed, 07-06, 07-07 done → run of 6 with grace.
    const s = computeStreak(
      ['2026-07-01', '2026-07-02', '2026-07-03', '2026-07-04', '2026-07-06', '2026-07-07'],
      TODAY,
      true,
    )
    expect(s.longest).toBe(6)
  })

  it('longest does not count a grace-covered gap when grace is disabled', () => {
    const s = computeStreak(
      ['2026-07-01', '2026-07-02', '2026-07-03', '2026-07-04', '2026-07-06', '2026-07-07'],
      TODAY,
      false,
    )
    expect(s.longest).toBe(4)
  })

  it('two separate long runs — the max wins', () => {
    const s = computeStreak(
      [
        '2026-05-01',
        '2026-05-02',
        '2026-05-03',
        '2026-05-04',
        '2026-06-10',
        '2026-06-11',
        '2026-06-12',
      ],
      TODAY,
      false,
    )
    expect(s.longest).toBe(4)
  })
})

describe('computeStreak — date handling', () => {
  it('is order-independent on input (dates get sorted internally)', () => {
    const asc = ['2026-07-07', '2026-07-08', '2026-07-09']
    const desc = [...asc].reverse()
    expect(computeStreak(asc, TODAY, false)).toEqual(computeStreak(desc, TODAY, false))
  })

  it('crosses month boundary in current-streak walk', () => {
    // Today = July 1; June 30 done, June 29 done.
    const s = computeStreak(['2026-06-29', '2026-06-30', '2026-07-01'], '2026-07-01', false)
    expect(s.current).toBe(3)
  })
})
