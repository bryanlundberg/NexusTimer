import {
  AA_TARGET,
  CHART_STEPS,
  DESTRUCTIVE,
  GRAPHIC_TARGET,
  ROLES,
  contrastRatio,
  ok,
  toCss,
  type ColorSchemeMode,
  type Oklch
} from '@/shared/lib/colorScheme'
import { clearing } from '@/shared/lib/vividColorScheme'
import { resolveLook, styleTokens } from './style-tokens'
import type { ProfileStyle } from './types'

const SHEET = ok(1, 0, 0)
const SHEET_TEXT_TARGET = 5
const MUTED_TARGET = 5.5
const GLASS_OPACITY = '88%'
const SHADE = [0.07, 0.18]
const LED_FALLOFF = [
  [0.3, '0px'],
  [0.12, 'min(10px, 0.7vw)'],
  [0.02, 'min(20px, 1.4vw)'],
  [0, 'min(34px, 2.4vw)']
] as const
const GLOW = { dark: [0.16, 0.13], light: [0.09, 0.07] }

type Look = ReturnType<typeof resolveLook>

const inkOn = (color: Oklch): Oklch =>
  contrastRatio(SHEET, color) >= contrastRatio(ok(0, 0, 0), color) ? SHEET : ok(0, 0, 0)

const grain = (mode: ColorSchemeMode, isFlooded: boolean) => {
  const channel = (mode === 'dark') === isFlooded ? 0 : 1
  const alpha = mode === 'dark' ? '0.2 -0.075' : '0.13 -0.05'
  return `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 ${channel} 0 0 0 0 ${channel} 0 0 0 0 ${channel} 0 0 0 ${alpha}'/%3E%3C/filter%3E%3Crect width='180' height='180' filter='url(%23n)'/%3E%3C/svg%3E")`
}

const glowTo = (direction: 'top' | 'right' | 'bottom' | 'left', color: Oklch) =>
  `linear-gradient(to ${direction}, ${LED_FALLOFF.map(([alpha, at]) => `${toCss(color, alpha)} ${at}`).join(', ')})`

const backdropOf = ({ plastic, finish }: ProfileStyle, { polarity, decor }: Look) => {
  const [first, second, third] = decor
  const edges =
    finish === 'led'
      ? [glowTo('bottom', first), glowTo('right', first), glowTo('left', second), glowTo('top', second)]
      : []
  const light =
    plastic === 'stickerless'
      ? [
          `linear-gradient(135deg, ${SHADE.map((alpha) => toCss(ok(polarity === 'dark' ? 0 : 1, 0, 0), alpha)).join(', ')})`
        ]
      : [
          `radial-gradient(90rem 52rem at 86% -12%, ${toCss(first, GLOW[polarity][0])}, transparent 72%)`,
          `radial-gradient(70rem 46rem at 0% 112%, ${toCss(third, GLOW[polarity][1])}, transparent 70%)`
        ]

  return [...edges, ...(finish === 'frosted' ? [grain(polarity, plastic === 'stickerless')] : []), ...light].join(', ')
}

const buildAppTokens = (style: ProfileStyle): Record<string, string> => {
  const look = resolveLook(style.plastic, style.color)
  const { polarity, toward, surfaces, text, muted, primary, decor, colorway } = look
  const [base, raised] = surfaces
  const accent = decor[0]
  const isFlooded = style.plastic === 'stickerless'

  const clear = (color: Oklch, target: number): Oklch => {
    const cleared = clearing(color, surfaces, target, toward)
    const isReadable = color.c < 0.01 || surfaces.every((surface) => contrastRatio(cleared, surface) >= target)
    return isReadable ? cleared : clear({ ...color, c: color.c * 0.85 }, target)
  }
  const destructive = clear(DESTRUCTIVE[polarity], GRAPHIC_TARGET)
  const roles = Object.entries(ROLES).map(([role, value]) => [
    role,
    toCss(clear(value[polarity], role.startsWith('timer-') ? GRAPHIC_TARGET : AA_TARGET))
  ])
  const charts = CHART_STEPS.map(({ dh, l, c }, index) => [
    `chart-${index + 1}`,
    toCss(clear(ok(l, c, (accent.h + dh) % 360), GRAPHIC_TARGET))
  ])
  const active = isFlooded
    ? raised
    : ok(polarity === 'dark' ? base.l + 0.12 : base.l - 0.07, Math.min(accent.c, 0.07), accent.h)
  const sheetAccent = clearing(colorway.onLight[0], [SHEET], GRAPHIC_TARGET, 0)

  const tokens: Record<string, string> = {
    ...Object.fromEntries([...roles, ...charts]),
    backdrop: backdropOf(style, look),
    'glass-opacity': GLASS_OPACITY,
    'muted-foreground': toCss(clearing(muted, surfaces, MUTED_TARGET, toward)),
    popover: toCss(raised),
    'popover-foreground': toCss(text),
    destructive: toCss(destructive),
    'destructive-foreground': toCss(inkOn(destructive)),
    sidebar: toCss(base),
    'sidebar-sheet-accent': toCss(sheetAccent),
    'sidebar-sheet-accent-text': toCss(clearing(colorway.onLight[0], [SHEET], SHEET_TEXT_TARGET, 0)),
    'sidebar-sheet-on-accent': toCss(inkOn(sheetAccent)),
    'sidebar-foreground': toCss(text),
    'sidebar-primary': toCss(primary),
    'sidebar-primary-foreground': toCss(inkOn(primary)),
    'sidebar-accent': toCss(active),
    'sidebar-accent-foreground': toCss(text),
    'sidebar-mark': toCss(isFlooded ? text : clearing(accent, [active], GRAPHIC_TARGET, toward)),
    'sidebar-border': toCss(text, polarity === 'dark' ? 0.16 : 0.14),
    'sidebar-ring': toCss(primary)
  }

  return Object.fromEntries(Object.entries(tokens).map(([name, value]) => [`--${name}`, value]))
}

export interface AppTheme {
  mode: ColorSchemeMode
  tokens: Record<string, string>
}

const cache = new Map<string, AppTheme>()

export function appTheme(style: ProfileStyle): AppTheme {
  const key = [style.plastic, style.color, style.finish].join(':')
  const cached = cache.get(key)
  if (cached) return cached

  const { colorScheme, ...own } = styleTokens(style.plastic, style.color) as Record<string, string>
  const theme: AppTheme = {
    mode: colorScheme === 'light' ? 'light' : 'dark',
    tokens: { ...own, ...buildAppTokens(style) }
  }
  cache.set(key, theme)
  return theme
}
