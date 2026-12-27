import { DIAGONAL } from '../paint'
import type { Brush, Scene } from '../scene'
import { glow } from '../scenery'
import { circle, ellipse, rect, shape, stroke } from '../shapes'

const CRATERS = [
  [26, 100, 13, 3.6],
  [98, 114, 15, 4],
  [60, 117, 8, 2.4],
  [108, 98, 7, 1.8]
] as const

function earth(brush: Brush) {
  const sea = brush.linear(
    [
      [0, '#6ad0ff'],
      [1, '#1a50c0']
    ],
    DIAGONAL
  )
  const land =
    'M58 30Q66 18 78 20Q84 26 76 32Q80 40 70 44Q60 42 58 30ZM84 44Q94 36 106 42V60Q92 68 86 58ZM70 54Q78 52 80 60Q78 70 70 66Z'
  return (
    glow(brush, 80, 42, 54, '#4aa8ff', 0.55) +
    brush.clip(
      '<circle cx="80" cy="42" r="26"/>',
      circle(80, 42, 26, sea) +
        shape(land, '#4fd08a') +
        stroke('M56 38Q70 34 84 37M76 26Q90 22 100 28M66 52Q80 48 92 52M60 60Q70 58 78 61', '#ffffff', 2.8, 0.85) +
        shape('M96 14Q112 48 74 70H112V14Z', '#050420', 0.5)
    )
  )
}

function rocket() {
  return (
    ellipse(48, 88, 17, 2.6, '#2c2658', 0.5) +
    stroke('M44 79L40 88M52 79L56 88', '#dcd8ff', 1.6) +
    shape('M44 76Q36 54 48 34Q60 54 52 76Z', '#f4f2ff') +
    shape('M48 34Q60 54 52 76H48Z', '#b0a8d8') +
    shape('M42.5 46Q45 38 48 34Q51 38 53.5 46Z', '#ff4d5e') +
    circle(48, 54, 4.2, '#2a2470') +
    circle(48, 54, 2.9, '#6ae6ff') +
    shape('M42 64L33 78V86L44 77ZM54 64L63 78V86L52 77Z', '#ff4d5e') +
    shape('M54 64L63 78V86L52 77Z', '#b8283f') +
    rect(44, 76, 8, 3, '#4a4478')
  )
}

export const moon: Scene = {
  time: 'night',
  sky: ['#2a2470', '#171248', '#080620'],
  orb: { x: 24, y: 28, r: 7 },
  clouds: [],
  space: true,
  draw(brush) {
    const { color } = brush
    const rim = color('#e6e2ff')
    const craters = CRATERS.map(
      ([x, y, rx, ry]) =>
        ellipse(x, y, rx, ry, color('#6a6496')) +
        ellipse(x + 0.8, y + ry * 0.28, rx * 0.86, ry * 0.72, color('#8d87b8')) +
        stroke(`M${x - rx} ${y}A${rx} ${ry} 0 0 0 ${x + rx} ${y}`, rim, 1, 0.8)
    ).join('')
    return (
      earth(brush) +
      shape('M0 82Q28 70 60 80T128 74V128H0Z', color('#5a5488')) +
      shape('M0 92Q36 80 70 90T128 88V128H0Z', color('#a7a1d0')) +
      shape('M70 90Q100 96 128 88V128H60Q90 112 70 90Z', color('#7a74a8')) +
      craters +
      rocket()
    )
  }
}
