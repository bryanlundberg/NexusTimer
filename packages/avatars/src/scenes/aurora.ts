import { DOWN } from '../paint'
import type { Scene } from '../scene'
import { glow, peak, pines } from '../scenery'
import { rect, shape } from '../shapes'

const RIBBONS = [
  ['M-4 20Q22 -6 46 14Q74 34 96 12Q112 -2 132 8V44Q112 34 98 50Q74 74 46 52Q22 36 -4 60Z', '#35f0a0', 0.62],
  ['M-4 4Q30 -16 56 4Q84 20 132 -10V22Q96 48 62 32Q34 16 -4 38Z', '#9a5cff', 0.55],
  ['M-4 34Q30 6 62 30Q90 50 132 22V52Q92 78 64 60Q36 42 -4 66Z', '#3fe0ff', 0.35]
] as const

export const aurora: Scene = {
  time: 'night',
  sky: ['#070b2e', '#0f2350', '#1c5a74', '#5fc0a8'],
  orb: { x: 72, y: 26, r: 8 },
  clouds: [
    [28, 44, 0.5],
    [104, 38, 0.45]
  ],
  draw(brush) {
    const { color, light, linear, time } = brush
    const strength = time === 'day' ? 0.5 : 1
    const ribbons = RIBBONS.map(([d, tint, opacity]) =>
      shape(
        d,
        linear(
          [
            [0, tint, 0],
            [0.6, tint, opacity * strength],
            [1, '#eafff2', opacity * strength]
          ],
          DOWN
        )
      )
    ).join('')
    const snow = color('#f0fdff', '#ffffff')
    const shade = color('#a5cce6', '#b8d4ec')
    return (
      ribbons +
      peak(26, 54, 62, 44, { lit: color('#4a7aa8', '#7a9ec0'), dark: color('#22406e', '#4f769e'), snow, shade }) +
      peak(100, 48, 72, 52, { lit: color('#4f82b0', '#86a8c8'), dark: color('#203a68', '#54799f'), snow, shade }) +
      shape('M0 90Q34 82 66 90T128 86V128H0Z', color('#a8d8e4', '#cfe6f4')) +
      shape('M0 100Q40 90 72 98T128 96V128H0Z', color('#e6f8fb', '#ffffff')) +
      pines(
        [
          [10, 98, 28],
          [22, 102, 34],
          [98, 96, 20],
          [108, 100, 34],
          [120, 104, 28]
        ],
        color('#0c2140', '#1c5a50'),
        color('#1d4560', '#2f806c')
      ) +
      glow(brush, 64, 96, 20, '#ffb84a', 0.6) +
      rect(73, 74, 4, 8, color('#5a3040', '#7a4a44')) +
      shape('M52 88L64 78V104H52Z', color('#5a3040', '#8a5548')) +
      shape('M64 78L80 88V104H64Z', color('#7a4148', '#b0705a')) +
      shape('M48 90L64 75L84 90L80 92L64 80L52 92Z', color('#f7fdff')) +
      rect(69, 91, 6, 7, light('#ffd76a', '#ffe9a0')) +
      rect(55, 92, 5, 12, color('#2c1828', '#4a2c30')) +
      shape('M60 104Q58 114 40 128H78Q74 114 80 104Z', color('#b9e2ec', '#d0e4f2'))
    )
  }
}
