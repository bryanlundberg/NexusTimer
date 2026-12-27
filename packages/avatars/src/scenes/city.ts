import type { Brush, Scene } from '../scene'
import { seeded, shimmer } from '../scenery'
import { circle, rect, shape, stroke } from '../shapes'

const GROUND = 112
const YELLOW = '#ffd76a'
const CYAN = '#6ae6ff'
const PINK = '#ff7ac8'

const BACK = [
  [-2, 14, 42],
  [12, 12, 54],
  [25, 13, 38],
  [82, 12, 48],
  [95, 14, 40],
  [110, 18, 56]
] as const

const FRONT = [
  [6, 17, 46, YELLOW],
  [40, 14, 62, CYAN],
  [56, 18, 78, YELLOW],
  [76, 14, 52, CYAN],
  [92, 17, 64, YELLOW],
  [112, 16, 38, CYAN],
  [24, 15, 34, YELLOW]
] as const

function windows({ light }: Brush, x: number, width: number, height: number, main: string, next: () => number) {
  let lit = ''
  for (let y = GROUND + 4 - height; y < GROUND - 4; y += 5)
    for (let column = x + 2.4; column < x + width - 2.6; column += 4)
      if (next() < 0.62) lit += rect(column, y, 2, 2.6, light(next() < 0.75 ? main : PINK, '#e2f4ff'))
  return lit
}

export const city: Scene = {
  time: 'sunset',
  sky: ['#140a3c', '#4a1a7a', '#c23a94', '#ff8a7a'],
  orb: { x: 64, y: 50, r: 33, sun: ['#ffe27a', '#ff3f8a'], striped: true },
  clouds: [
    [24, 38, 0.5],
    [106, 30, 0.5]
  ],
  draw(brush) {
    const { color, light } = brush
    const next = seeded(777)
    const wall = color('#1e1048', '#4f78a4')
    const lit = color('#35206e', '#86b0d2')
    const back = BACK.map(([x, w, h]) => rect(x, GROUND - h, w, h + 16, color('#6a2488', '#a6cbe0'))).join('')
    const front = FRONT.map(
      ([x, w, h, main]) =>
        rect(x, GROUND - h, w, h + 16, wall) +
        rect(x, GROUND - h, w * 0.28, h + 16, lit) +
        windows(brush, x, w, h, main, next)
    ).join('')
    return (
      back +
      front +
      shape('M56 34L65 24L74 34Z', lit) +
      stroke('M65 24V12', color('#6a4ac0', '#6a8ab0'), 1.4) +
      circle(65, 12, 1.6, '#ff4a6a') +
      shape('M40 50H54L50 45H44Z', lit) +
      rect(0, 108, 128, 20, color('#120832', '#2f6a98')) +
      shimmer(64, 111, 127, 56, light('#ff5aa0', '#d8f0ff'), 5)
    )
  }
}
