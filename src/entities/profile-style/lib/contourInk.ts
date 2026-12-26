import { deepen, type AccentVar } from './shades'

export const INK = deepen('--st-c', 74)

export const blend = (from: AccentVar, to: AccentVar, amount: number) =>
  `color-mix(in oklab, var(${from}), var(${to}) ${amount}%)`
