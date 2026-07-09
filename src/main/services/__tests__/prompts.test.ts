import { describe, expect, it } from 'vitest'
import { pickPromptIndex } from '../prompts'

describe('pickPromptIndex', () => {
  it('same date + same count returns the same index across many calls', () => {
    const dates = ['2026-07-09', '2026-01-01', '2026-12-31']
    for (const d of dates) {
      const first = pickPromptIndex(d, 30)
      for (let i = 0; i < 10; i++) {
        expect(pickPromptIndex(d, 30)).toBe(first)
      }
    }
  })

  it('returns an index in range', () => {
    for (let day = 1; day <= 365; day++) {
      const m = String(((day - 1) % 12) + 1).padStart(2, '0')
      const dd = String(((day - 1) % 28) + 1).padStart(2, '0')
      const idx = pickPromptIndex(`2026-${m}-${dd}`, 30)
      expect(idx).toBeGreaterThanOrEqual(0)
      expect(idx).toBeLessThan(30)
    }
  })

  it('rotates across consecutive days (not stuck on the same value)', () => {
    // With 30 prompts, 7 consecutive days should produce at least 3 distinct indices.
    const idxs = new Set<number>()
    for (let d = 1; d <= 7; d++) {
      idxs.add(pickPromptIndex(`2026-07-0${d}`, 30))
    }
    expect(idxs.size).toBeGreaterThanOrEqual(3)
  })

  it('handles count=0 without dividing by zero', () => {
    expect(pickPromptIndex('2026-07-09', 0)).toBe(0)
  })

  it('handles count=1 (only one prompt) → always 0', () => {
    expect(pickPromptIndex('2026-07-09', 1)).toBe(0)
    expect(pickPromptIndex('2026-01-01', 1)).toBe(0)
  })
})
