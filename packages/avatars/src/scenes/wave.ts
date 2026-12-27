import { ABSOLUTE } from '../paint'
import type { Scene } from '../scene'
import { dots, shape, stroke } from '../shapes'

const CREST = 'M130 10Q104 9 84 19Q76 15 69 21Q60 18 54 26Q45 24 42 32Q33 32 32 41Q24 42 25 50Q18 53 21 60'

export const wave: Scene = {
  time: 'sunset',
  sky: ['#ff9a6b', '#ffc58a', '#ffe9bf', '#fff3d6'],
  orb: { x: 38, y: 62, r: 17, sun: ['#ff6b57', '#f0445a'] },
  clouds: [
    [20, 28, 0.5],
    [48, 14, 0.35]
  ],
  meteor: [-48, -4],
  draw({ color, linear }) {
    const body = linear(
      [
        [0, color('#2f8fc4')],
        [0.5, color('#17549c')],
        [1, color('#0d2a66')]
      ],
      `x1="0" y1="14" x2="0" y2="128" ${ABSOLUTE}`
    )
    const foam = color('#ffffff')
    return (
      shape('M0 88Q14 82 28 88T56 88T90 88V128H0Z', color('#3f9cc0')) +
      shape('M130 20Q104 14 78 24Q44 34 28 56Q52 44 62 56Q74 74 58 92Q44 106 0 104V128H130Z', body) +
      shape('M130 34Q88 28 66 42Q84 58 76 82Q68 104 30 112Q84 118 104 88Q114 62 130 54Z', color('#1f6fb4')) +
      shape('M130 42Q100 36 82 44Q96 62 88 84Q80 104 56 112Q96 112 110 86Q118 66 130 62Z', color('#4fb3dc')) +
      shape('M130 50Q110 46 97 50Q106 64 101 80Q95 98 80 108Q106 104 116 84Q122 70 130 68Z', color('#a5e3ee')) +
      stroke('M34 55Q54 45 66 56Q78 74 62 93Q50 105 20 107', color('#e9fbff'), 2.4) +
      shape(
        `${CREST}Q17 65 22 70Q25 66 26 62Q31 66 33 59Q39 61 40 53Q47 56 49 47Q56 51 60 43Q67 47 72 39Q80 42 86 35Q100 28 130 30Z`,
        color('#bfe6f2')
      ) +
      shape(
        `${CREST}Q23 55 28 55Q31 57 32 50Q38 52 40 44Q46 47 49 39Q56 43 60 35Q67 39 73 31Q80 34 87 27Q102 20 130 22Z`,
        foam
      ) +
      dots(
        [
          [14, 76, 1.5],
          [13, 50, 1.3],
          [18, 42, 1],
          [27, 34, 1.2],
          [36, 24, 1],
          [48, 19, 1.3]
        ],
        foam
      ) +
      shape('M0 108Q18 98 38 108T80 108T128 104V128H0Z', color('#0b2459', '#123a80')) +
      stroke('M2 109Q18 100 37 109T80 109T126 106', color('#dff6fb'), 2) +
      stroke('M14 119Q30 113 46 119T84 118', color('#3f86c0'), 1.6)
    )
  }
}
