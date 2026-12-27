import { mix } from './color'
import { DOWN } from './paint'
import type { Brush } from './scene'
import { circle, group, polygon, polyline, rect, shape, stroke } from './shapes'

type Radial = Pick<Brush, 'radial'>

export function seeded(seed: number) {
  let state = seed
  return () => {
    state = (state * 48271) % 2147483647
    return state / 2147483647
  }
}

export function glow({ radial }: Radial, x: number, y: number, r: number, color: string, opacity: number) {
  const fill = radial([
    [0, color, opacity],
    [0.35, color, +(opacity * 0.45).toFixed(2)],
    [1, color, 0]
  ])
  return circle(x, y, r, fill)
}

export function range(heights: readonly number[], color: string) {
  const step = 132 / (heights.length - 1)
  return shape(polygon([[-2, 130], ...heights.map((y, i) => [i * step - 2, y] as const), [130, 130]]), color)
}

type PeakColors = { lit: string; dark: string; snow: string; shade: string }

export function peak(x: number, y: number, w: number, h: number, { lit, dark, snow, shade }: PeakColors) {
  const at = (dx: number, dy: number) => [x + w * dx, y + h * dy] as const
  const ridge = [at(0, 0), at(0.05, 0.2), at(-0.03, 0.36), at(0.08, 0.58), at(0.02, 1)]
  const crest = ridge.slice(0, 3)
  const left = [at(-0.05, 0.31), at(-0.1, 0.42), at(-0.12, 0.31), at(-0.18, 0.39)]
  const right = [at(0.04, 0.44), at(0.08, 0.31), at(0.14, 0.4), at(0.175, 0.31)]
  return (
    shape(polygon([...ridge, at(-0.5, 1), at(-0.27, 0.5), at(-0.2, 0.43)]), lit) +
    shape(polygon([...ridge, at(0.52, 1), at(0.3, 0.55), at(0.2, 0.36)]), dark) +
    shape(polygon([at(-0.2, 0.43), at(-0.13, 0.62), at(-0.2, 1), at(-0.5, 1), at(-0.27, 0.5)]), mix(lit, dark, 0.45)) +
    shape(polygon([at(0.2, 0.36), at(0.17, 0.6), at(0.28, 1), at(0.52, 1), at(0.3, 0.55)]), mix(dark, lit, 0.22)) +
    shape(polygon([...crest, ...left]), snow) +
    shape(polygon([...crest, ...right]), shade)
  )
}

export function pine(x: number, y: number, h: number, dark: string, lit: string) {
  const side = (direction: number) =>
    [0, 1, 2, 3]
      .map((i) => {
        const top = y - h + h * 0.2 * i
        const bottom = top + h * 0.34
        return polygon([
          [x, top],
          [x + direction * h * 0.42 * (0.42 + 0.2 * i), bottom],
          [x, bottom]
        ])
      })
      .join('')
  return rect(x - h * 0.035, y - h * 0.1, h * 0.07, h * 0.1, dark) + shape(side(-1), lit) + shape(side(1), dark)
}

export type Tree = readonly [x: number, y: number, height: number]

export const pines = (trees: readonly Tree[], dark: string, lit: string) =>
  trees.map(([x, y, h]) => pine(x, y, h, dark, lit)).join('')

export function shimmer(x: number, top: number, bottom: number, width: number, color: string, seed: number) {
  const next = seeded(seed * 991)
  let lines = ''
  for (let y = top; y < bottom; y += 3.2) {
    const depth = (y - top) / (bottom - top)
    const length = width * (0.45 + 0.75 * depth) * (0.6 + next() * 0.5)
    const start = x - length / 2 + (next() - 0.5) * 4
    lines += stroke(
      polyline([
        [start, y],
        [start + length, y]
      ]),
      color,
      1.5,
      0.9 - 0.55 * depth
    )
  }
  return lines
}

const CLOUD = 'M-22 0Q-22 -7 -14 -7Q-12 -15 -3 -14Q3 -20 10 -14Q18 -14 18 -7Q25 -7 25 0Z'

export const cloud = (x: number, y: number, scale: number, color: string, opacity = 0.9) =>
  group(`translate(${x} ${y}) scale(${scale})`, shape(CLOUD, color, opacity))

export const water = ({ linear }: Pick<Brush, 'linear'>, y: number, colors: readonly string[]) =>
  rect(
    0,
    y,
    128,
    128 - y,
    linear(
      colors.map((color, i) => [+(i / (colors.length - 1)).toFixed(2), color]),
      DOWN
    )
  )
