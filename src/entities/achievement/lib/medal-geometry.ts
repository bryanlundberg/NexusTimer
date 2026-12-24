import type { AchievementKind } from '../model/achievement-kind'

export type Point = readonly [number, number]

export const MEDAL_SIZE = 96
const CENTER = MEDAL_SIZE / 2
const LIGHT: Point = [-0.5, -0.866]

const round = (value: number) => Math.round(value * 100) / 100

export const polygon = (points: readonly Point[]) => `M${points.map(([x, y]) => `${round(x)} ${round(y)}`).join('L')}Z`

const regular = (sides: number, radius: number, turn: number): Point[] =>
  Array.from({ length: sides }, (_, index) => {
    const angle = ((index * 360) / sides + turn - 90) * (Math.PI / 180)
    return [CENTER + radius * Math.cos(angle), CENTER + radius * Math.sin(angle)] as const
  })

const normalOf = ([ax, ay]: Point, [bx, by]: Point): Point => {
  const length = Math.hypot(bx - ax, by - ay)
  return [(by - ay) / length, (ax - bx) / length]
}

const edgesOf = (points: readonly Point[]) =>
  points.map((from, index) => [from, points[(index + 1) % points.length]] as const)

export function inset(points: readonly Point[], distance: number): Point[] {
  const lines = edgesOf(points).map(([from, to]) => {
    const [nx, ny] = normalOf(from, to)
    return { nx, ny, offset: nx * from[0] + ny * from[1] - distance }
  })

  return lines.map((line, index) => {
    const previous = lines[(index + lines.length - 1) % lines.length]
    const determinant = previous.nx * line.ny - previous.ny * line.nx
    return [
      (previous.offset * line.ny - previous.ny * line.offset) / determinant,
      (previous.nx * line.offset - previous.offset * line.nx) / determinant
    ] as const
  })
}

function clip(points: readonly Point[], [nx, ny]: Point, offset: number): Point[] {
  const side = ([x, y]: Point) => nx * x + ny * y - offset

  return edgesOf(points).flatMap(([from, to]) => {
    const start = side(from)
    const end = side(to)
    const kept = start <= 0 ? [from] : []
    if (start * end >= 0) return kept
    const amount = start / (start - end)
    return [...kept, [from[0] + (to[0] - from[0]) * amount, from[1] + (to[1] - from[1]) * amount] as const]
  })
}

export interface Facet {
  d: string
  light: number
}

const bevel = (outer: readonly Point[], inner: readonly Point[], direction: 1 | -1): Facet[] =>
  edgesOf(outer).map(([from, to], index) => {
    const [nx, ny] = normalOf(from, to)
    return {
      d: polygon([from, to, inner[(index + 1) % inner.length], inner[index]]),
      light: direction * (nx * LIGHT[0] + ny * LIGHT[1])
    }
  })

const OUTLINES: Record<AchievementKind, Point[]> = {
  speed: regular(6, 40, 0),
  volume: [
    [13, 13],
    [83, 13],
    [83, 64],
    [64, 83],
    [13, 83]
  ],
  dedication: [
    [14, 12],
    [82, 12],
    [82, 53],
    [48, 87],
    [14, 53]
  ],
  explorer: regular(8, 40, -22.5),
  special: [
    [40, 7],
    [56, 7],
    [89, 40],
    [89, 56],
    [56, 89],
    [40, 89],
    [7, 56],
    [7, 40]
  ]
}

const middle: Point = [CENTER, CENTER]
const fan = (face: readonly Point[], lights: readonly number[]): Facet[] =>
  edgesOf(face).map(([from, to], index) => ({ d: polygon([middle, from, to]), light: lights[index % lights.length] }))

const cubeFaces = (face: readonly Point[]): Facet[] => [
  { d: polygon([face[5], face[0], face[1], middle]), light: 1 },
  { d: polygon([face[4], face[5], middle, face[3]]), light: 0 },
  { d: polygon([middle, face[1], face[2], face[3]]), light: -1 }
]

const tiles = (face: readonly Point[]): Facet[] => {
  const [left, top] = face[0]
  const size = (face[1][0] - left) / 3
  return Array.from({ length: 9 }, (_, index) => {
    const x = left + (index % 3) * size
    const y = top + Math.floor(index / 3) * size
    const square: Point[] = [
      [x + 0.8, y + 0.8],
      [x + size - 0.8, y + 0.8],
      [x + size - 0.8, y + size - 0.8],
      [x + 0.8, y + size - 0.8]
    ]
    const cut =
      index === 8 ? clip(square, [Math.SQRT1_2, Math.SQRT1_2], (face[2][0] + face[2][1]) * Math.SQRT1_2 - 0.8) : square
    return { d: polygon(cut), light: 1 - (index % 3) * 0.5 - Math.floor(index / 3) * 0.5 }
  })
}

const chevrons = (face: readonly Point[]): Facet[] => {
  const [left, top] = face[0]
  const right = face[1][0]
  const depth = (right - left) / 2
  return [0, 1, 2, 3, 4].flatMap((step) => {
    const y = top - depth + step * 17
    const band: Point[] = [
      [left, y],
      [CENTER, y + depth],
      [right, y],
      [right, y + 8.5],
      [CENTER, y + depth + 8.5],
      [left, y + 8.5]
    ]
    const leftHalf = clip(band.slice(0, 2).concat(band.slice(4)), [0, -1], -top)
    const rightHalf = clip([band[1], band[2], band[3], band[4]], [0, -1], -top)
    return [leftHalf, rightHalf].flatMap((half, side) => {
      const slope: Point = side === 0 ? [-Math.SQRT1_2, Math.SQRT1_2] : [Math.SQRT1_2, Math.SQRT1_2]
      const [tipX, tipY] = face[3]
      const kept = half.length > 2 ? clip(half, slope, slope[0] * tipX + slope[1] * tipY) : half
      return kept.length > 2 ? [{ d: polygon(kept), light: side === 0 ? 1 : 0.2 }] : []
    })
  })
}

export interface MedalShape {
  track: string
  ring: string
  body: string
  outerBevel: Facet[]
  innerBevel: Facet[]
  face: string
  pattern: Facet[]
  clipPath: string
}

const ringFrom = ([first, second, ...rest]: readonly Point[]) =>
  polygon([[(first[0] + second[0]) / 2, (first[1] + second[1]) / 2], second, ...rest, first])

const RIM = 4.2
const LIP = 2.6

function buildShape(kind: AchievementKind): MedalShape {
  const outline = OUTLINES[kind]
  const crest = inset(outline, RIM)
  const face = inset(crest, LIP)
  const track = inset(outline, -4.4)
  const patterns: Record<AchievementKind, () => Facet[]> = {
    speed: () => cubeFaces(face),
    volume: () => tiles(face),
    dedication: () => chevrons(face),
    explorer: () => fan(face, [1, -0.4]),
    special: () => fan(face, [1, 0.2, -0.6, 0.4, -1, 0, -0.6, 0.6])
  }

  return {
    track: polygon(track),
    ring: ringFrom(track),
    body: polygon(outline),
    outerBevel: bevel(outline, crest, 1),
    innerBevel: bevel(crest, face, -1),
    face: polygon(face),
    pattern: patterns[kind](),
    clipPath: `polygon(${outline.map(([x, y]) => `${round((x / MEDAL_SIZE) * 100)}% ${round((y / MEDAL_SIZE) * 100)}%`).join(',')})`
  }
}

export const MEDAL_SHAPES: Record<AchievementKind, MedalShape> = {
  special: buildShape('special'),
  speed: buildShape('speed'),
  volume: buildShape('volume'),
  dedication: buildShape('dedication'),
  explorer: buildShape('explorer')
}

const GAP = 0.14

export function segmentDashes(filled: number): string {
  const whole = Math.floor(filled)
  const partial = filled - whole
  const dashes = Array.from({ length: whole }, () => `${round(1 - GAP)} ${GAP}`)
  if (partial > 0) dashes.push(`${round(Math.max(0.04, partial * (1 - GAP)))}`)
  else if (dashes.length === 0) dashes.push('0')
  else dashes[dashes.length - 1] = `${round(1 - GAP)}`
  return `${dashes.join(' ')} 1000`
}
