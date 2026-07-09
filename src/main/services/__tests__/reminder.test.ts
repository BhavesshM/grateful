import { describe, expect, it } from 'vitest'
import { msUntilNext } from '../reminder'

const HOUR = 60 * 60 * 1000
const MIN = 60 * 1000

describe('msUntilNext', () => {
  it('returns delta until later-today when target is in the future', () => {
    const now = new Date(2026, 6, 9, 20, 30, 0, 0) // 8:30 PM
    expect(msUntilNext('21:00', now)).toBe(30 * MIN)
  })

  it('rolls to tomorrow when target already passed today', () => {
    const now = new Date(2026, 6, 9, 22, 0, 0, 0) // 10:00 PM
    // Next 21:00 is 23 hours away.
    expect(msUntilNext('21:00', now)).toBe(23 * HOUR)
  })

  it('rolls to tomorrow when target equals now (boundary — no zero-delay reschedule)', () => {
    const now = new Date(2026, 6, 9, 21, 0, 0, 0)
    expect(msUntilNext('21:00', now)).toBe(24 * HOUR)
  })

  it('handles midnight targets', () => {
    const now = new Date(2026, 6, 9, 23, 30, 0, 0)
    expect(msUntilNext('00:00', now)).toBe(30 * MIN)
  })
})
