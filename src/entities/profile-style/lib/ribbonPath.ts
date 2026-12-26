import type { Point } from './geometry'

export const fixed = (value: number, digits = 1) => value.toFixed(digits)

export const coords = ([x, y]: Point) => `${fixed(x)} ${fixed(y)}`

export const polyline = (points: readonly Point[]) => `M${points.map(coords).join('L')}`
