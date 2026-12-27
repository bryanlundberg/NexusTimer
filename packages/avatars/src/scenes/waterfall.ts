import { DOWN } from '../paint'
import type { Scene } from '../scene'
import { pine, range } from '../scenery'
import { dots, rect, shape, stroke } from '../shapes'

export const waterfall: Scene = {
  time: 'day',
  sky: ['#2a8ac0', '#7ad0d8', '#d8f4d8', '#fff4c0'],
  orb: { x: 64, y: 34, r: 13, sun: ['#ffffff', '#fff0a8'] },
  clouds: [
    [30, 24, 0.5],
    [102, 30, 0.45]
  ],
  draw({ color, linear }) {
    const foam = color('#ffffff')
    const stream = linear(
      [
        [0, color('#d8fbff')],
        [0.5, color('#6ad4ec')],
        [1, color('#e8ffff')]
      ],
      DOWN
    )
    return (
      range([60, 52, 56, 48, 54, 50, 58, 50, 60], color('#7ac0b8')) +
      rect(44, 54, 40, 60, color('#2a6a78')) +
      shape('M50 52H78V112H50Z', stream) +
      stroke('M55 54V106M62 56V98M68 54V108M74 58V100', foam, 2.2, 0.9) +
      stroke('M58.5 60V104M71 62V102', color('#2fa0c8'), 1.4, 0.7) +
      shape('M0 40L18 42L30 46L44 50L52 54L49 70L53 84L47 100L50 114H0Z', color('#7a5a5a')) +
      shape('M30 46L44 50L52 54L49 70L53 84L47 100L50 114H36L40 92L34 76L40 62Z', color('#4a3448')) +
      shape('M128 38L110 42L96 47L84 50L76 54L79 72L75 86L81 100L78 114H128Z', color('#5a4050')) +
      shape('M128 38L110 42L96 47L92 64L98 80L92 98L96 114H128Z', color('#8a6660')) +
      shape('M-2 34Q12 30 24 38Q40 40 54 53Q46 58 38 54Q30 58 22 51Q10 56 -2 50Z', color('#2fa060')) +
      shape('M-2 34Q12 30 24 38Q36 39 46 47Q30 44 20 44Q8 42 -2 44Z', color('#7ad070')) +
      shape('M130 32Q116 30 106 38Q90 40 74 53Q82 58 90 54Q98 58 106 51Q118 56 130 50Z', color('#1f8058')) +
      shape('M130 32Q116 30 106 38Q94 39 84 46Q98 43 108 44Q120 42 130 44Z', color('#5abf68')) +
      pine(14, 38, 24, color('#125048'), color('#1f7a58')) +
      pine(27, 43, 17, color('#125048'), color('#1f7a58')) +
      pine(114, 37, 26, color('#0f4844'), color('#1a6c54')) +
      pine(101, 43, 16, color('#0f4844'), color('#1a6c54')) +
      shape('M0 106Q40 98 64 104T128 104V128H0Z', color('#2f9cc0')) +
      shape('M0 116Q40 108 72 114T128 112V128H0Z', color('#1a6aa0')) +
      dots(
        [
          [46, 109.6, 7],
          [56, 111.6, 8],
          [66, 112.6, 8],
          [76, 111.6, 8],
          [84, 109.6, 6],
          [61, 106.6, 7],
          [71, 106.6, 6]
        ],
        color('#bfeaf4')
      ) +
      dots(
        [
          [46, 107, 6],
          [56, 109, 6.9],
          [66, 110, 6.9],
          [76, 109, 6.9],
          [84, 107, 5.2]
        ],
        foam
      ) +
      stroke('M22 118q8 -3 16 0M88 120q8 -3 16 0M52 123q10 -3 20 0', color('#bfeef4'), 1.6)
    )
  }
}
