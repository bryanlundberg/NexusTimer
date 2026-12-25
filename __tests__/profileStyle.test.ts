import { afterEach, describe, expect, it, vi } from 'vitest'
import { accountStyle, plusMonths } from '@/entities/profile-style/lib/accountStyle'
import { DEFAULT_STYLE, normalizeSaved, normalizeStyle } from '@/entities/profile-style/lib/normalizeStyle'
import { monthsFromSeed, styleFromSeed } from '@/entities/profile-style/lib/styleFromSeed'
import { EMBLEM_TIERS, emblemTierFor } from '@/entities/profile-style/model/emblem-tiers'
import { styleTokens } from '@/entities/profile-style/model/style-tokens'
import {
  STYLE_COLORS,
  STYLE_COMBINATIONS,
  STYLE_OPTIONS,
  STYLE_PLASTICS,
  type StyleSlot
} from '@/entities/profile-style/model/types'
import { STYLE_SETS } from '@/features/profile-style-studio/model/styleSets'
import { contrastRatio } from '@/shared/lib/colorScheme'

const parse = (css: string) => {
  const match = /^oklch\(([\d.]+) ([\d.]+) ([\d.]+)\)$/.exec(css)
  if (!match) throw new Error(`Unexpected color ${css}`)
  return { l: Number(match[1]), c: Number(match[2]), h: Number(match[3]) }
}

const LOOKS = STYLE_PLASTICS.flatMap((plastic) => STYLE_COLORS.map((color) => [plastic, color] as const))
const slots = Object.keys(STYLE_OPTIONS) as StyleSlot[]

describe('styleTokens', () => {
  it.each(LOOKS)('keeps every text readable on %s %s', (plastic, color) => {
    const tokens = styleTokens(plastic, color) as Record<string, string>
    const ratio = (a: string, b: string) => contrastRatio(parse(tokens[a]), parse(tokens[b]))

    for (const surface of ['--background', '--card', '--muted']) {
      for (const text of ['--foreground', '--muted-foreground', '--st-text-a', '--st-text-b']) {
        expect(ratio(text, surface), `${text} on ${surface}`).toBeGreaterThanOrEqual(4.5)
      }
    }
    expect(ratio('--primary', '--primary-foreground')).toBeGreaterThanOrEqual(4.5)
    expect(ratio('--st-on-a', '--st-a')).toBeGreaterThanOrEqual(4.5)
    expect(ratio('--st-lcd-ink', '--st-lcd')).toBeGreaterThanOrEqual(4.5)
  })

  it.each(LOOKS)('declares the color scheme its surface needs on %s %s', (plastic, color) => {
    const tokens = styleTokens(plastic, color) as Record<string, string>
    const lightSurface = parse(tokens['--background']).l > parse(tokens['--foreground']).l

    expect(tokens.colorScheme).toBe(lightSurface ? 'light' : 'dark')
  })
})

describe('profile styles', () => {
  it('counts every combination on offer', () => {
    expect(STYLE_COMBINATIONS).toBe(slots.reduce((total, slot) => total * STYLE_OPTIONS[slot].length, 1))
    expect(STYLE_COMBINATIONS).toBeGreaterThan(2_000_000)
  })

  it('gives a person the same sample style every time, and different people different ones', () => {
    expect(styleFromSeed('user-1')).toEqual(styleFromSeed('user-1'))
    expect(monthsFromSeed('user-1')).toBe(monthsFromSeed('user-1'))

    const looks = new Set(Array.from({ length: 200 }, (_, index) => JSON.stringify(styleFromSeed(`user-${index}`))))
    expect(looks.size).toBe(200)
  })

  it('only samples valid options and never an empty slot', () => {
    for (let index = 0; index < 200; index++) {
      const style = styleFromSeed(`user-${index}`)
      expect(normalizeStyle(style)).toEqual(style)
      expect(Object.values(style)).not.toContain('none')
    }
  })

  it('ships curated sets that are valid and all different', () => {
    for (const set of STYLE_SETS) expect(normalizeStyle(set.style)).toEqual(set.style)
    expect(new Set(STYLE_SETS.map((set) => JSON.stringify(set.style))).size).toBe(STYLE_SETS.length)
  })
})

describe('saved styles', () => {
  it('replaces options that no longer exist with the default', () => {
    expect(normalizeStyle({ plastic: 'white', frame: 'retired-frame' })).toEqual({ ...DEFAULT_STYLE, plastic: 'white' })
    expect(normalizeStyle(null)).toEqual(DEFAULT_STYLE)
  })

  it('drops broken entries and repairs the months', () => {
    const saved = normalizeSaved({ a: { style: DEFAULT_STYLE, months: 'x' }, b: null, c: { months: 7 } })

    expect(saved).toEqual({ a: { style: DEFAULT_STYLE, months: 0 }, c: { style: DEFAULT_STYLE, months: 7 } })
    expect(normalizeSaved('broken')).toEqual({})
  })
})

describe('style kept in the account', () => {
  const since = new Date(2026, 11, 25, 10).getTime()

  afterEach(() => void vi.useRealTimers())

  it.each([
    [new Date(2026, 11, 25, 10, 5), 0],
    [new Date(2027, 0, 24, 23), 0],
    [new Date(2027, 0, 25, 10), 1],
    [new Date(2027, 11, 25, 10), 12],
    [new Date(2026, 11, 25, 9), 0]
  ])('counts whole months with Plus on %s', (today, months) => {
    vi.useFakeTimers({ now: today })

    expect(plusMonths(since)).toBe(months)
  })

  it('needs both Plus and a style, and survives options this version does not know', () => {
    vi.useFakeTimers({ now: new Date(2027, 2, 25, 10) })
    const newer = { ...DEFAULT_STYLE, plastic: 'white', frame: 'from-the-future' } as never

    expect(accountStyle({ _id: 'a', plus: { since } })).toBeNull()
    expect(accountStyle({ _id: 'a', profileStyle: DEFAULT_STYLE })).toBeNull()
    expect(accountStyle({ _id: 'a', plus: { since }, profileStyle: newer })).toEqual({
      style: { ...DEFAULT_STYLE, plastic: 'white' },
      months: 3
    })
  })
})

describe('emblemTierFor', () => {
  it('holds each stage until the next threshold', () => {
    expect([0, 1, 2, 3, 11, 12, 35, 36, 90].map((months) => emblemTierFor(months).label)).toEqual([
      'Cross',
      'Cross',
      'Cross',
      'F2L',
      'OLL',
      'PLL',
      'Solved',
      'World class',
      'World class'
    ])
  })

  it('climbs in order', () => {
    expect(EMBLEM_TIERS.map((tier) => tier.level)).toEqual([1, 2, 3, 4, 5, 6])
    expect(EMBLEM_TIERS.map((tier) => tier.months)).toEqual(
      EMBLEM_TIERS.map((tier) => tier.months).toSorted((a, b) => a - b)
    )
  })
})
