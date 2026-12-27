import type { AvatarTime } from '@nexustimer/contracts'
import { mix } from '../color'
import { DIAGONAL } from '../paint'
import type { Scene } from '../scene'
import { glow } from '../scenery'
import { circle, ellipse, group, shape } from '../shapes'

const X = 62
const Y = 66
const R = 33

const COLORS: Record<AvatarTime, { light: string; mid: string; deep: string; ring: string }> = {
  dawn: { light: '#ffe3ee', mid: '#f29ac4', deep: '#9a55b8', ring: '#ffd6e6' },
  day: { light: '#c9fbf0', mid: '#4cc3dc', deep: '#2a62c0', ring: '#d8f4ff' },
  sunset: { light: '#fff0b0', mid: '#ffb03a', deep: '#c23a4a', ring: '#ffe9a8' },
  night: { light: '#ffe0b0', mid: '#f0805f', deep: '#b8466a', ring: '#ffd9a8' }
}

const BANDS = [
  [0, -44, 20],
  [0.6, -24, 8],
  [0.2, -16, 7],
  [1, -9, 10],
  [0.4, 1, 6],
  [1.35, 7, 9],
  [0.75, 16, 7],
  [2, 23, 24]
] as const

const RINGS = [
  [55, 14, 5.5, 0],
  [48.5, 11.8, 3, 0.45],
  [59.6, 15.8, 1.6, -1]
] as const

export const planet: Scene = {
  time: 'night',
  sky: ['#4b2f9c', '#23155c', '#0c0828'],
  orb: { x: 104, y: 28, r: 7.5 },
  clouds: [],
  space: true,
  draw(brush) {
    const { light, mid, deep, ring } = COLORS[brush.time]
    const tone = (t: number) => (t <= 1 ? mix(light, mid, t) : mix(mid, deep, t - 1))
    const bands = BANDS.map(([t, y, h]) =>
      shape(`M${X - R - 2} ${Y + y}q${R + 2} 7 ${2 * R + 4} 0v${h + 1}q-${R + 2} 7 -${2 * R + 4} 0z`, tone(t))
    ).join('')
    const rings = (sweep: 0 | 1) =>
      RINGS.map(([rx, ry, width, t]) => {
        const color = t < 0 ? mix(ring, '#ffffff', 0.5) : mix(ring, mid, t)
        return `<path d="M${X - rx} ${Y}A${rx} ${ry} 0 0 ${sweep} ${X + rx} ${Y}" fill="none" stroke="${color}" stroke-width="${width}"/>`
      }).join('')
    const storm = ellipse(X - 9, Y + 13, 7, 3.6, light, 0.85) + ellipse(X - 9, Y + 13, 4.4, 2, tone(1.2))
    const ringShadow = `<ellipse cx="${X}" cy="${Y + 3}" rx="54" ry="14" fill="none" stroke="#3a0f3f" stroke-width="5" opacity=".3"/>`
    const globe = brush.clip(`<circle cx="${X}" cy="${Y}" r="${R}"/>`, bands + storm + ringShadow)
    const small = brush.linear(
      [
        [0, mix(light, '#ffffff', 0.4)],
        [1, deep]
      ],
      DIAGONAL
    )
    return (
      glow(brush, X, Y, 56, mid, 0.4) +
      group(`rotate(-20 ${X} ${Y})`, rings(1) + globe + rings(0)) +
      shape(
        `M${X + 19} ${Y - 27}A${R} ${R} 0 0 1 ${X - 6} ${Y + 32.4}A44 44 0 0 0 ${X + 19} ${Y - 27}Z`,
        '#1c0b40',
        0.38
      ) +
      circle(22, 102, 4, small)
    )
  }
}
