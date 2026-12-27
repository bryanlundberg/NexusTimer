import { ABSOLUTE } from '../paint'
import type { Scene } from '../scene'
import { glow, shimmer, water } from '../scenery'
import { circle, rect, shape, stroke } from '../shapes'

const BEAM = '#fff2a8'

export const lighthouse: Scene = {
  time: 'night',
  sky: ['#0a1838', '#17406a', '#2f7a90', '#7ac0b0'],
  orb: { x: 26, y: 32, r: 9 },
  clouds: [
    [26, 56, 0.5],
    [108, 30, 0.45]
  ],
  draw(brush) {
    const { clip, color, light, linear, time } = brush
    const strength = time === 'day' ? 0.3 : 0.75
    const beam = (d: string, end: number) =>
      shape(
        d,
        linear(
          [
            [0, BEAM, strength],
            [1, BEAM, 0.05]
          ],
          `x1="74" y1="0" x2="${end}" y2="0" ${ABSOLUTE}`
        )
      )
    const stripes =
      shape('M58 54L90 60V68L58 62ZM58 72L90 78V86L58 80Z', color('#e8404e')) +
      shape('M76 44H90V90H79Z', '#1a1440', 0.28)
    const frame = color('#1c2850', '#3a4a6a')
    return (
      beam('M74 36L-10 6V50Z', -10) +
      beam('M74 36L140 16V50Z', 132) +
      water(brush, 86, [color('#2f8a9a', '#5ac6d8'), color('#0a2348', '#1a6aa4')]) +
      shimmer(26, 89, 112, 14, color('#ffeec0', '#ffffff'), 4) +
      shape('M46 128L52 104L60 98L64 88L88 86L96 94L108 98L114 110L128 114V128Z', color('#1a2446', '#5c5c6c')) +
      shape('M46 128L52 104L60 98L64 88L74 87L70 100L76 112L68 128Z', color('#3f5478', '#92929e')) +
      shape('M62 89Q76 82 92 88L88 91H64Z', color('#4f9a6a', '#6cc474')) +
      glow(brush, 74, 36, 22, '#ffe27a', 0.9) +
      shape('M66 46H82L86 87H62Z', color('#f7f2ea', '#ffffff')) +
      clip('<path d="M66 46H82L86 87H62Z"/>', stripes) +
      rect(63.5, 43, 21, 3.6, frame) +
      rect(68, 31, 12, 12, light('#fff0a0', '#fff8d0')) +
      stroke('M68 31V43M74 31V43M80 31V43', frame, 1.3) +
      shape('M65 31.5L74 22L83 31.5Z', color('#e8404e')) +
      shape('M74 22L83 31.5H76Z', color('#a82840')) +
      circle(74, 21, 1.6, color('#e8404e')) +
      rect(72, 80, 5, 7, frame) +
      stroke('M40 116Q50 108 58 116T78 118T104 116T126 120', color('#dff6f2', '#ffffff'), 2.4, 0.85) +
      stroke('M4 104Q12 100 20 104M10 118Q22 113 32 118', color('#7fd0d0', '#d0f4f4'), 1.5, 0.8)
    )
  }
}
