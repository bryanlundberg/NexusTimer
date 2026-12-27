import { DOWN } from '../paint'
import type { Brush, Scene } from '../scene'
import { cloud, seeded, water } from '../scenery'
import { dots, ellipse, group, rect, shape, stroke, type Dot } from '../shapes'

const BLOSSOMS: readonly Dot[] = [
  [6, 26, 11],
  [20, 16, 12],
  [34, 12, 9],
  [14, 40, 8],
  [28, 30, 8],
  [30, 44, 5],
  [2, 44, 7]
]

const smaller = (dx: number, dy: number, scale: number) => BLOSSOMS.map(([x, y, r]): Dot => [x - dx, y - dy, r * scale])

function mountain({ color, linear }: Brush) {
  const slope = linear(
    [
      [0, color('#6a86d0')],
      [1, color('#8aa8e0')]
    ],
    DOWN
  )
  return (
    shape('M-6 88Q30 74 50 36L56 38L62 35L68 38L74 36Q94 74 134 88Z', slope) +
    shape('M66 37L68 38L74 36Q94 74 134 88H78Q84 60 66 37Z', color('#4a62b0'), 0.75) +
    shape(
      'M50 36L56 38L62 35L68 38L74 36Q79 47 85 56L79 53L76 60L70 52L64 62L58 52L52 59L47 53L39 57Q45 47 50 36Z',
      color('#ffffff')
    ) +
    shape('M66 37L68 38L74 36Q79 47 85 56L79 53L76 60L71 53Q71 44 66 37Z', color('#c0d0f4'))
  )
}

function gate({ color }: Brush) {
  const dark = color('#a81c38')
  return (
    shape('M42.5 68H48.5L49.5 116H41.5ZM79.5 68H85.5L86.5 116H78.5Z', color('#e8343f')) +
    shape('M46 68H48.5L49.5 116H46.5ZM83 68H85.5L86.5 116H83.5Z', dark) +
    rect(36, 74, 56, 5, color('#d02a3c')) +
    rect(61, 66, 6, 9, dark) +
    shape('M30 58Q64 66 98 58L96 67Q64 71 32 67Z', color('#f0444c')) +
    shape('M28 55Q64 63 100 55L98.5 60Q64 67 29.5 60Z', color('#2c1c40'))
  )
}

function petals(color: string) {
  const next = seeded(909)
  return Array.from({ length: 16 }, () => ellipse(8 + next() * 112, 30 + next() * 80, 1.6, 1, color, 0.9)).join('')
}

export const fuji: Scene = {
  time: 'day',
  sky: ['#6ab8e8', '#a8dcf0', '#ffe3e0', '#ffd0d8'],
  orb: { x: 102, y: 32, r: 11, sun: ['#ff6a6a', '#f0405a'] },
  clouds: [
    [84, 16, 0.4],
    [112, 54, 0.45]
  ],
  draw(brush) {
    const { color } = brush
    const mist = color('#ffffff')
    return (
      group('translate(-6.4 -14) scale(1.1 1.12)', mountain(brush)) +
      cloud(28, 76, 0.7, mist) +
      cloud(102, 72, 0.6, mist) +
      water(brush, 84, [color('#a8d8f0'), color('#2f6ab0')]) +
      group('translate(18 45) scale(.72)', gate(brush)) +
      stroke('M42 125Q50 121 58 125M72 125Q80 121 88 125', color('#eafaff'), 1.6, 0.8) +
      stroke('M-2 40Q14 34 30 18', color('#5a3040'), 4) +
      stroke('M12 34Q22 36 28 42', color('#5a3040'), 2.2) +
      dots(BLOSSOMS, color('#e8709f')) +
      dots(smaller(1, 1.5, 0.78), color('#ffb0d0')) +
      dots(smaller(2, 2.6, 0.36), color('#ffe3f0')) +
      petals(color('#ffc0dc'))
    )
  }
}
