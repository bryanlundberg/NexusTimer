export type Point = readonly [number, number]

export const FRAME_SIZE = 120
export const CENTER = FRAME_SIZE / 2
export const AVATAR_RADIUS = 42

const round = (value: number) => Math.round(value * 100) / 100

const at = ([x, y]: Point) => `${round(x)} ${round(y)}`

export const polar = (radius: number, degrees: number): Point => {
  const angle = ((degrees - 90) * Math.PI) / 180
  return [CENTER + radius * Math.cos(angle), CENTER + radius * Math.sin(angle)]
}

export const spoke = (radius: number, degrees: number): Point => {
  const angle = ((degrees - 90) * Math.PI) / 180
  return [radius * Math.cos(angle), radius * Math.sin(angle)]
}

export const lerp = (from: Point, to: Point, amount: number): Point => [
  from[0] + (to[0] - from[0]) * amount,
  from[1] + (to[1] - from[1]) * amount
]

export const polygon = (points: readonly Point[]) => `M${points.map(at).join('L')}Z`

export const arc = (radius: number, from: number, to: number) =>
  `M${at(polar(radius, from))}A${radius} ${radius} 0 ${to - from > 180 ? 1 : 0} 1 ${at(polar(radius, to))}`

export const ring = (inner: number, outer: number) => {
  const circle = (radius: number, sweep: 0 | 1) =>
    `M${CENTER - radius} ${CENTER}a${radius} ${radius} 0 1 ${sweep} ${radius * 2} 0a${radius} ${radius} 0 1 ${sweep} ${-radius * 2} 0Z`
  return circle(outer, 1) + circle(inner, 0)
}

export const wedge = (inner: number, from: number, to: number, outline: readonly Point[]) =>
  `M${at(polar(inner, from))}L${outline.map(at).join('L')}L${at(polar(inner, to))}A${inner} ${inner} 0 0 0 ${at(polar(inner, from))}Z`

export const sector = (inner: number, outer: number, from: number, to: number, cut = 0) => {
  const large = to - from > 180 ? 1 : 0
  const cutAngle = cut ? (cut / outer) * (180 / Math.PI) : 0
  const notch = cut ? `L${at(polar(outer - cut, to))}` : ''
  return `M${at(polar(inner, from))}L${at(polar(outer, from))}A${outer} ${outer} 0 ${large} 1 ${at(polar(outer, to - cutAngle))}${notch}L${at(polar(inner, to))}A${inner} ${inner} 0 ${large} 0 ${at(polar(inner, from))}Z`
}

export const range = (count: number) => Array.from({ length: count }, (_, index) => index)

export const notchedSquare = (x: number, y: number, size: number, cut = size * 0.2) =>
  `M${round(x)} ${round(y)}h${round(size)}v${round(size - cut)}l${round(-cut)} ${round(cut)}h${round(cut - size)}Z`
