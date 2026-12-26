export type AccentVar = '--st-a' | '--st-b' | '--st-c' | '--st-d'

export const ACCENT_VARS: readonly AccentVar[] = ['--st-a', '--st-b', '--st-c', '--st-d']

export const lighten = (color: AccentVar, amount = 28) => `color-mix(in oklab, var(${color}), white ${amount}%)`

export const darken = (color: AccentVar, amount = 28) =>
  `color-mix(in oklab, var(${color}), var(--st-shade) ${amount}%)`

export const deepen = (color: AccentVar, amount: number) => `color-mix(in oklab, var(${color}), black ${amount}%)`
