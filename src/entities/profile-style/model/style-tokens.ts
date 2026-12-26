import type { CSSProperties } from 'react'
import { AA_TARGET, contrastRatio, ok, toCss, type ColorSchemeMode, type Oklch } from '@/shared/lib/colorScheme'
import { MAX_DARKENING, clearing, textFor, vividBase } from '@/shared/lib/vividColorScheme'
import { COLORWAYS } from './colorways'
import type { StyleColor, StylePlastic } from './types'

const DECOR_TARGET: Record<ColorSchemeMode, number> = { dark: 3, light: 1.6 }

interface Plastic {
  polarity: ColorSchemeMode
  surfaces: [Oklch, Oklch, Oklch]
  body: [Oklch, Oklch, Oklch]
}

const WHITE = ok(1, 0, 0)
const BLACK = ok(0, 0, 0)

const inkOn = (color: Oklch): Oklch => (contrastRatio(WHITE, color) >= contrastRatio(BLACK, color) ? WHITE : BLACK)

const tint = (l: number, color: Oklch, chroma: number) => ok(l, Math.min(color.c, chroma), color.h)

const PLASTICS: Record<StylePlastic, (flood: Oklch) => Plastic> = {
  black: (flood) => ({
    polarity: 'dark',
    surfaces: [tint(0.16, flood, 0.02), tint(0.21, flood, 0.026), tint(0.28, flood, 0.034)],
    body: [tint(0.25, flood, 0.03), tint(0.4, flood, 0.045), tint(0.13, flood, 0.02)]
  }),
  white: (flood) => ({
    polarity: 'light',
    surfaces: [tint(0.985, flood, 0.006), tint(1, flood, 0), tint(0.95, flood, 0.014)],
    body: [tint(0.93, flood, 0.014), tint(1, flood, 0), tint(0.78, flood, 0.03)]
  }),
  tinted: (flood) => ({
    polarity: 'dark',
    surfaces: [tint(0.23, flood, 0.075), tint(0.28, flood, 0.085), tint(0.34, flood, 0.095)],
    body: [tint(0.33, flood, 0.09), tint(0.48, flood, 0.11), tint(0.18, flood, 0.06)]
  }),
  pastel: (flood) => ({
    polarity: 'light',
    surfaces: [tint(0.92, flood, 0.05), tint(0.955, flood, 0.03), tint(0.885, flood, 0.065)],
    body: [tint(0.87, flood, 0.07), tint(0.97, flood, 0.02), tint(0.7, flood, 0.1)]
  }),
  ivory: () => ({
    polarity: 'light',
    surfaces: [ok(0.95, 0.03, 85), ok(0.975, 0.018, 88), ok(0.905, 0.042, 82)],
    body: [ok(0.89, 0.045, 82), ok(0.98, 0.015, 88), ok(0.72, 0.06, 72)]
  }),
  stickerless: (flood) => {
    const deep = vividBase(flood, 'dark')
    const polarity = flood.l - deep.l <= MAX_DARKENING ? 'dark' : 'light'
    const base = polarity === 'dark' ? deep : vividBase(flood, 'light')
    const raise = (step: number) => ok(Math.min(base.l + step, 1), base.c, base.h)
    return {
      polarity,
      surfaces: [base, raise(0.04), raise(0.08)],
      body:
        polarity === 'dark'
          ? [tint(0.26, base, 0.09), tint(0.44, base, 0.13), tint(0.16, base, 0.06)]
          : [tint(0.96, base, 0.04), tint(1, base, 0), tint(0.7, base, 0.12)]
    }
  }
}

export const resolveLook = (plasticId: StylePlastic, colorId: StyleColor) => {
  const { flood, ...colorway } = COLORWAYS[colorId]
  const { polarity, surfaces, body } = PLASTICS[plasticId](flood)
  const accents = polarity === 'dark' ? colorway.accents : colorway.onLight
  const toward: 0 | 1 = polarity === 'dark' ? 1 : 0
  const [base] = surfaces
  const text = textFor(tint(base.l, flood, 0.25), polarity)
  const muted = clearing(ok(base.l, text.c, text.h), surfaces, AA_TARGET + 0.4, toward)
  const decor = accents.map((accent) => clearing(accent, [...surfaces, body[0]], DECOR_TARGET[polarity], toward))
  const [textA, textB] = accents.map((accent) => {
    const cleared = clearing(accent, surfaces, AA_TARGET, toward)
    return surfaces.every((surface) => contrastRatio(cleared, surface) >= AA_TARGET) ? cleared : text
  })
  const primary = plasticId === 'stickerless' ? text : textA

  return { flood, colorway, polarity, toward, surfaces, body, text, muted, decor, textA, textB, primary }
}

const buildTokens = (plasticId: StylePlastic, colorId: StyleColor): Record<string, string> => {
  const { flood, colorway, polarity, surfaces, body, text, muted, decor, textA, textB, primary } = resolveLook(
    plasticId,
    colorId
  )
  const [base, raised, subtle] = surfaces
  const lcd = tint(0.18, flood, 0.03)

  return {
    background: toCss(base),
    foreground: toCss(text),
    card: toCss(raised),
    'card-foreground': toCss(text),
    primary: toCss(primary),
    'primary-foreground': toCss(textFor(primary, polarity === 'dark' ? 'light' : 'dark')),
    secondary: toCss(subtle),
    'secondary-foreground': toCss(text),
    muted: toCss(subtle),
    'muted-foreground': toCss(muted),
    accent: toCss(subtle),
    'accent-foreground': toCss(text),
    border: toCss(text, polarity === 'dark' ? 0.16 : 0.14),
    input: toCss(text, 0.2),
    ring: toCss(primary),
    'st-a': toCss(decor[0]),
    'st-b': toCss(decor[1]),
    'st-c': toCss(decor[2]),
    'st-d': toCss(decor[3]),
    'st-on-a': toCss(inkOn(decor[0])),
    'st-text-a': toCss(textA),
    'st-text-b': toCss(textB),
    'st-body': toCss(body[0]),
    'st-body-hi': toCss(body[1]),
    'st-body-lo': toCss(body[2]),
    'st-ink': toCss(text),
    'st-lcd': toCss(lcd),
    'st-lcd-ink': toCss(clearing(colorway.accents[0], [lcd], AA_TARGET, 1)),
    'st-blend': polarity === 'dark' ? 'screen' : 'multiply',
    'st-uv': polarity === 'dark' ? '0.62' : '0.42',
    'st-uv-floor': polarity === 'dark' ? '0.12' : '0.24',
    'st-grain': polarity === 'dark' ? 'soft-light' : 'overlay',
    'st-shade': polarity === 'dark' ? 'black' : toCss(ok(0.35, 0.05, flood.h))
  }
}

const cache = new Map<string, CSSProperties>()

export function styleTokens(plastic: StylePlastic, color: StyleColor): CSSProperties {
  const key = `${plastic}:${color}`
  const cached = cache.get(key)
  if (cached) return cached

  const { flood } = COLORWAYS[color]
  const tokens = {
    colorScheme: PLASTICS[plastic](flood).polarity,
    ...Object.fromEntries(Object.entries(buildTokens(plastic, color)).map(([name, value]) => [`--${name}`, value]))
  } as CSSProperties
  cache.set(key, tokens)
  return tokens
}
