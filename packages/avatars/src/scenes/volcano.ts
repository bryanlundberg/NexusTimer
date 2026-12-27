import type { Scene } from '../scene'
import { glow, range, seeded } from '../scenery'
import { circle, dots, shape, stroke } from '../shapes'

const FLOWS = [
  ['M60 46Q58 60 64 68T58 88T66 110', 5, 2],
  ['M72 46Q74 62 82 72T92 98', 3.4, 1.2],
  ['M54 48Q48 64 42 74T34 96', 2.6, 0.9]
] as const

function embers() {
  const next = seeded(4421)
  return Array.from({ length: 26 }, () => {
    const angle = -Math.PI * (0.18 + next() * 0.64)
    const distance = 14 + next() * 38
    const size = 0.6 + next() * 1.3
    return circle(
      64 + Math.cos(angle) * distance,
      42 + Math.sin(angle) * distance,
      size,
      next() < 0.5 ? '#ffd76a' : '#ff7a3a'
    )
  }).join('')
}

export const volcano: Scene = {
  time: 'sunset',
  sky: ['#1c0b2e', '#5a1640', '#c23a3a', '#ff8a4a'],
  orb: { x: 22, y: 50, r: 9 },
  clouds: [
    [16, 62, 0.45],
    [110, 58, 0.5]
  ],
  meteor: [32, 16],
  draw(brush) {
    const { color } = brush
    const smoke = color('#3a1638', '#77727f')
    return (
      glow(brush, 64, 36, 58, '#ff6a2e', brush.time === 'day' ? 0.45 : 0.75) +
      dots(
        [
          [40, 20, 14],
          [54, 12, 16],
          [74, 10, 17],
          [90, 20, 14],
          [30, 30, 9],
          [100, 30, 9],
          [64, 22, 13]
        ],
        smoke
      ) +
      dots(
        [
          [52, 18, 10],
          [70, 16, 12],
          [62, 28, 8],
          [84, 24, 7],
          [44, 25, 7]
        ],
        color('#8a2c40', '#b8a3a4'),
        0.75
      ) +
      embers() +
      shape('M56 46Q58 28 52 20Q62 24 63 12Q70 22 74 18Q71 32 74 46Z', '#ff7a2e') +
      shape('M60 46Q61 34 59 28Q65 31 66 22Q69 32 69 46Z', '#ffe58a') +
      range([88, 82, 88, 78, 90, 84, 80, 88, 84], color('#6e2238', '#7fae98')) +
      shape('M52 44L58 47L64 45L68 110H4Q34 84 52 44Z', color('#4a1f3c', '#7a6468')) +
      shape('M64 45L70 47L77 44Q94 84 126 110H62Z', color('#260f28', '#4a3c48')) +
      shape('M52 44L58 47L64 45L70 47L77 44L75 42H54Z', '#ffb04a') +
      FLOWS.map(([d, outer, inner]) => stroke(d, '#ff5a2a', outer) + stroke(d, '#ffd05a', inner)).join('') +
      shape('M0 104Q30 96 64 106T128 100V128H0Z', color('#17091c', '#2c5a40')) +
      shape('M62 104Q58 112 70 116Q86 120 80 130H46Q54 120 52 114Q52 108 57 105Z', '#ff5a2a') +
      shape('M61 107Q58 113 66 118Q76 122 70 130H56Q60 121 57 114Q56 109 58 107Z', '#ffd05a')
    )
  }
}
