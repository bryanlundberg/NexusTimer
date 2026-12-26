import { describe, expect, it } from 'vitest'
import { DEFAULT_STYLE } from '@/entities/profile-style/lib/normalizeStyle'
import { appTheme } from '@/entities/profile-style/model/app-theme'
import { STYLE_COLORS, STYLE_FINISHES, STYLE_PLASTICS } from '@/entities/profile-style/model/types'
import { buildColorScheme, contrastRatio } from '@/shared/lib/colorScheme'
import { buildVividColorScheme } from '@/shared/lib/vividColorScheme'

const parse = (css: string) => {
  const match = /^oklch\(([\d.]+) ([\d.]+) ([\d.]+)\)$/.exec(css)
  if (!match) throw new Error(`Unexpected color ${css}`)
  return { l: Number(match[1]), c: Number(match[2]), h: Number(match[3]) }
}

const LOOKS = STYLE_PLASTICS.flatMap((plastic) => STYLE_COLORS.map((color) => [plastic, color] as const))
const APP_TOKENS = Object.keys({ ...buildColorScheme('blue', 'light'), ...buildVividColorScheme('blue') })
const WHITE = 'oklch(1 0 0)'

describe('app theme of a styled profile', () => {
  it.each(LOOKS)('replaces every color the app paints on %s %s', (plastic, color) => {
    const { tokens } = appTheme({ ...DEFAULT_STYLE, plastic, color })

    expect(APP_TOKENS.filter((name) => !tokens[`--${name}`])).toEqual([])
  })

  it.each(LOOKS)('keeps the whole app readable on %s %s', (plastic, color) => {
    const { mode, tokens } = appTheme({ ...DEFAULT_STYLE, plastic, color })
    const read = (name: string) => parse(tokens[`--${name}`])
    const ratio = (text: string, surface: string) => contrastRatio(read(text), read(surface))

    for (const surface of ['background', 'card', 'popover', 'muted', 'secondary', 'accent']) {
      for (const text of ['foreground', 'muted-foreground', 'record', 'faster', 'slower', 'success', 'warning']) {
        expect(ratio(text, surface), `${text} on ${surface}`).toBeGreaterThanOrEqual(4.5)
      }
    }
    for (const surface of ['background', 'card']) {
      for (const mark of [
        'timer-ready',
        'timer-inspect',
        'destructive',
        'chart-1',
        'chart-2',
        'chart-3',
        'chart-4',
        'chart-5'
      ]) {
        expect(ratio(mark, surface), `${mark} on ${surface}`).toBeGreaterThanOrEqual(3)
      }
    }
    for (const surface of ['sidebar', 'sidebar-accent']) {
      expect(ratio('sidebar-foreground', surface), surface).toBeGreaterThanOrEqual(4.5)
      expect(ratio('sidebar-mark', surface), surface).toBeGreaterThanOrEqual(3)
    }
    for (const surface of ['background', 'card', 'secondary']) {
      expect(ratio('muted-foreground', surface), `room for grain and glow on ${surface}`).toBeGreaterThanOrEqual(5.35)
    }
    expect(ratio('primary-foreground', 'primary')).toBeGreaterThanOrEqual(4.5)
    expect(ratio('destructive-foreground', 'destructive')).toBeGreaterThanOrEqual(4.5)
    expect(ratio('sidebar-primary-foreground', 'sidebar-primary')).toBeGreaterThanOrEqual(4.5)
    expect(mode).toBe(read('background').l > read('foreground').l ? 'light' : 'dark')
  })

  it.each(LOOKS)('keeps the accent of %s %s visible on the white menu sheet', (plastic, color) => {
    const { tokens } = appTheme({ ...DEFAULT_STYLE, plastic, color })
    const accent = parse(tokens['--sidebar-sheet-accent'])

    expect(contrastRatio(accent, parse(WHITE))).toBeGreaterThanOrEqual(3)
    expect(contrastRatio(parse(tokens['--sidebar-sheet-accent-text']), parse(WHITE))).toBeGreaterThanOrEqual(4.5)
    expect(contrastRatio(accent, parse(tokens['--sidebar-sheet-on-accent']))).toBeGreaterThanOrEqual(4.5)
  })

  it('lights the edges only with LED and adds grain only when frosted', () => {
    const backdrops = Object.fromEntries(
      STYLE_FINISHES.map((finish) => [finish, appTheme({ ...DEFAULT_STYLE, finish }).tokens['--backdrop']])
    )
    const plain = backdrops.matte

    expect(STYLE_FINISHES.filter((finish) => backdrops[finish] !== plain).sort()).toEqual(['frosted', 'led'])
    expect(backdrops.frosted).toContain('feTurbulence')
    expect(backdrops.led.match(/linear-gradient\(to (top|right|bottom|left)/g)).toHaveLength(4)
  })
})
