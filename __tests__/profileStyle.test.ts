import { readFileSync } from 'node:fs'
import { createElement, type ReactElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { prerender } from 'react-dom/static'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { accountStyle, plusMonths } from '@/entities/profile-style/lib/accountStyle'
import { DEFAULT_STYLE, normalizeSaved, normalizeStyle } from '@/entities/profile-style/lib/normalizeStyle'
import { randomStyle } from '@/entities/profile-style/lib/randomStyle'
import { seededRandom } from '@/entities/profile-style/lib/seeded-random'
import { EMBLEM_TIERS, emblemTierFor } from '@/entities/profile-style/model/emblem-tiers'
import { styleTokens } from '@/entities/profile-style/model/style-tokens'
import {
  STYLE_COLORS,
  STYLE_COMBINATIONS,
  STYLE_EFFECTS,
  STYLE_FINISHES,
  STYLE_FRAMES,
  STYLE_OPTIONS,
  STYLE_PLASTICS,
  STYLE_PLATES,
  type StyleSlot
} from '@/entities/profile-style/model/types'
import { EFFECT_POSES, loadEffect } from '@/entities/profile-style/lib/effects/catalog'
import { AvatarFrame } from '@/entities/profile-style/ui/AvatarFrame'
import { FinishLayer } from '@/entities/profile-style/ui/FinishLayer'
import { PlateArt } from '@/entities/profile-style/ui/PlateArt'
import { STYLE_SETS } from '@/features/profile-style-studio/model/styleSets'
import { contrastRatio } from '@/shared/lib/colorScheme'

const parse = (css: string) => {
  const match = /^oklch\(([\d.]+) ([\d.]+) ([\d.]+)\)$/.exec(css)
  if (!match) throw new Error(`Unexpected color ${css}`)
  return { l: Number(match[1]), c: Number(match[2]), h: Number(match[3]) }
}

const drawn = async (art: ReactElement) => new Response((await prerender(art)).prelude).text()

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

  it('scrambles into valid styles that never leave a slot empty', () => {
    const random = seededRandom('scramble')
    const looks = Array.from({ length: 200 }, () => randomStyle(random))

    for (const style of looks) {
      expect(normalizeStyle(style)).toEqual(style)
      expect(Object.values(style)).not.toContain('none')
    }
    expect(new Set(looks.map((style) => JSON.stringify(style))).size).toBe(200)
  })

  it('ships curated sets that are valid and all different', () => {
    for (const set of STYLE_SETS) expect(normalizeStyle(set.style)).toEqual(set.style)
    expect(new Set(STYLE_SETS.map((set) => JSON.stringify(set.style))).size).toBe(STYLE_SETS.length)
    expect(new Set(STYLE_SETS.map((set) => set.id)).size).toBe(STYLE_SETS.length)
    expect(STYLE_SETS).toHaveLength(36)
  })
})

describe('textures', () => {
  const plates = STYLE_PLATES.filter((plate) => plate !== 'none')
  const draw = (plate: (typeof plates)[number], seed: string, width = 400) =>
    drawn(createElement(PlateArt, { plate, seed, width }))

  it('fills the five column grids', () => {
    expect(plates.length % 5).toBe(0)
  })

  it.each(plates)('draws %s the same way every time and without broken numbers', async (plate) => {
    const art = await draw(plate, 'user-1')

    expect(art).toContain('<svg')
    expect(art).toBe(await draw(plate, 'user-1'))
    expect(`${art}${await draw(plate, 'user-2', 960)}`).not.toMatch(/NaN|undefined|Infinity/)
  })
})

describe('frames', () => {
  it.each(STYLE_FRAMES.filter((frame) => frame !== 'none'))('draws %s without broken numbers', async (frame) => {
    const layers = await Promise.all(
      (['back', 'front'] as const).map((layer) => drawn(createElement(AvatarFrame, { frame, layer, seed: 'user-1' })))
    )

    expect(layers.join('')).toContain('<svg')
    expect(layers.join('')).not.toMatch(/NaN|undefined|Infinity/)
  })
})

describe('animations', () => {
  it.each(STYLE_EFFECTS.filter((effect) => effect !== 'none'))('loads %s', async (effect) => {
    expect(await loadEffect(effect)).toBeTypeOf('function')
    expect(EFFECT_POSES[effect]).toBeGreaterThan(0)
  })
})

describe('finishes', () => {
  const css = readFileSync('src/entities/profile-style/ui/finish.module.css', 'utf8')

  it('leaves matte bare', () => {
    expect(renderToStaticMarkup(createElement(FinishLayer, { finish: 'matte' }))).toBe('')
  })

  it.each(STYLE_FINISHES.filter((finish) => finish !== 'matte'))('paints %s', (finish) => {
    const layer = renderToStaticMarkup(createElement(FinishLayer, { finish }))

    expect(layer).toContain('aria-hidden')
    expect(css).toContain(`.${finish} {`)
    expect(layer.includes('data-style-light')).toBe(css.includes(`.${finish}::before`))
  })
})

describe('saved styles', () => {
  it('replaces options that no longer exist with the default', () => {
    expect(normalizeStyle({ plastic: 'white', frame: 'retired-frame' })).toEqual({ ...DEFAULT_STYLE, plastic: 'white' })
    expect(normalizeStyle({ ...DEFAULT_STYLE, finish: 'holo' })).toEqual(DEFAULT_STYLE)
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
    expect([0, 1, 2, 3, 11, 12, 35, 36, 90].map((months) => emblemTierFor(months).level)).toEqual([
      1, 1, 1, 2, 3, 4, 5, 6, 6
    ])
  })

  it('climbs in order', () => {
    expect(EMBLEM_TIERS.map((tier) => tier.level)).toEqual([1, 2, 3, 4, 5, 6])
    expect(EMBLEM_TIERS.map((tier) => tier.months)).toEqual(
      EMBLEM_TIERS.map((tier) => tier.months).toSorted((a, b) => a - b)
    )
  })
})
