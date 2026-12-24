import { describe, expect, it } from 'vitest'
import { formatShortDate } from '@/shared/lib/formatShortDate'

const now = new Date(2026, 11, 23)

describe('formatShortDate', () => {
  it('drops the year only for the current one', () => {
    expect(formatShortDate(new Date(2026, 8, 6), 'en', now)).toBe('Sep 6')
    expect(formatShortDate(new Date(2025, 8, 6), 'en', now)).toBe('Sep 6, 2025')
  })
})
