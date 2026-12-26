import type { AccentVar } from './shades'

export type GradientStops = readonly (readonly [color: string, offset: number, opacity?: number])[]

export const mixColors = (from: string, to: string, amount: number) => `color-mix(in oklab, ${from}, ${to} ${amount}%)`

export const blend = (from: AccentVar, to: AccentVar, amount: number) => mixColors(`var(${from})`, `var(${to})`, amount)
