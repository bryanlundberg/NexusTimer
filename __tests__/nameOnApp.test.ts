import { describe, expect, it } from 'vitest'
import { COLORWAYS } from '@/entities/profile-style/model/colorways'
import { nameTokens } from '@/entities/profile-style/model/name-tokens'
import type { StyleColor } from '@/entities/profile-style/model/types'
import { buildColorScheme, contrastRatio, ok, PALETTES } from '@/shared/lib/colorScheme'
import { buildVividColorScheme, supportsVivid, vividPolarity } from '@/shared/lib/vividColorScheme'
import type { Colors } from '@/shared/types/colors'

const parse = (css: string) => {
  const [l, c, h] = css
    .match(/[\d.]+(?:e-?\d+)?%?/g)!
    .map((part) => (part.endsWith('%') ? parseFloat(part) / 100 : Number(part)))
  return ok(l, c, h)
}
const LIGHTNESS = { light: '0.3', dark: '0.9' }

const backgrounds = (Object.keys(PALETTES) as Colors[]).flatMap((color) => [
  { name: `${color} light`, mode: 'light' as const, css: buildColorScheme(color, 'light').background },
  { name: `${color} dark`, mode: 'dark' as const, css: buildColorScheme(color, 'dark').background },
  ...(supportsVivid(color)
    ? [{ name: `${color} vivid`, mode: vividPolarity(color), css: buildVividColorScheme(color).background }]
    : [])
])

describe('names without a card', () => {
  it.each(backgrounds)('stay readable on $name', ({ mode, css }) => {
    const ratios = (Object.keys(COLORWAYS) as StyleColor[]).flatMap((color) => {
      const tokens = nameTokens({ plastic: 'black', color }) as Record<string, string>
      return ['--st-text-a', '--st-text-b'].map((name) =>
        contrastRatio(parse(tokens[name].replace('var(--name-l)', LIGHTNESS[mode])), parse(css))
      )
    })

    expect(Math.min(...ratios)).toBeGreaterThanOrEqual(4.5)
  })
})
