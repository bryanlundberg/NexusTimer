type Point = readonly [number, number]
type Segment = readonly [Point, Point, Point]
export type Hill = { start: Point; segments: readonly Segment[] }

export const SCENE_WIDTH = 1440
export const SCENE_HEIGHT = 900
const GROUND = SCENE_HEIGHT + 700

export const HILLS = {
  back: {
    start: [0, 650],
    segments: [
      [
        [200, 610],
        [420, 630],
        [640, 650]
      ],
      [
        [860, 670],
        [1100, 600],
        [1440, 640]
      ]
    ]
  },
  mid: {
    start: [0, 730],
    segments: [
      [
        [260, 690],
        [520, 700],
        [760, 725]
      ],
      [
        [1000, 750],
        [1220, 680],
        [1440, 715]
      ]
    ]
  },
  front: {
    start: [0, 822],
    segments: [
      [
        [320, 782],
        [700, 808],
        [1000, 798]
      ],
      [
        [1300, 788],
        [1300, 782],
        [1440, 802]
      ]
    ]
  }
} as const satisfies Record<string, Hill>

export const hillEdge = (hill: Hill) =>
  `M${hill.start.join(' ')} ${hill.segments.map(([a, b, c]) => `C${a.join(' ')} ${b.join(' ')} ${c.join(' ')}`).join(' ')}`

export const hillFill = (hill: Hill) => `${hillEdge(hill)} V${GROUND} H0 Z`

const cubic = (p0: number, p1: number, p2: number, p3: number, t: number) => {
  const u = 1 - t
  return u * u * u * p0 + 3 * u * u * t * p1 + 3 * u * t * t * p2 + t * t * t * p3
}

export function hillY(hill: Hill, x: number) {
  let from: Point = hill.start
  let last: Point = hill.start
  for (const [c1, c2, end] of hill.segments) {
    for (let i = 1; i <= 40; i++) {
      const t = i / 40
      const point: Point = [cubic(from[0], c1[0], c2[0], end[0], t), cubic(from[1], c1[1], c2[1], end[1], t)]
      if (point[0] >= x) {
        const ratio = (x - last[0]) / (point[0] - last[0] || 1)
        return last[1] + (point[1] - last[1]) * ratio
      }
      last = point
    }
    from = end
  }
  return last[1]
}

const ridgePath = (ridge: readonly Point[]) => `M${ridge.map((p) => p.join(' ')).join(' L')} V${GROUND} H0 Z`

const lerp = (a: Point, b: Point, k: number): Point => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]

const ridgeCaps = (ridge: readonly Point[], depth: number) =>
  ridge.slice(1, -1).flatMap((peak, i) => {
    const left = ridge[i]
    const right = ridge[i + 2]
    if (peak[1] > left[1] || peak[1] > right[1]) return []
    const l = lerp(peak, left, depth)
    const r = lerp(peak, right, depth)
    const dip = (Math.min(l[1], r[1]) - peak[1]) * 0.75 + peak[1]
    return [
      `M${peak.join(' ')} L${r.join(' ')} L${peak[0] + (r[0] - peak[0]) * 0.55} ${dip} L${peak[0] + (r[0] - peak[0]) * 0.2} ${dip - 6} L${peak[0] - (peak[0] - l[0]) * 0.15} ${dip + 4} L${peak[0] - (peak[0] - l[0]) * 0.55} ${dip - 3} L${l.join(' ')} Z`
    ]
  })

const FAR_RIDGE: Point[] = [
  [0, 560],
  [160, 470],
  [300, 530],
  [470, 440],
  [640, 520],
  [780, 455],
  [930, 525],
  [1110, 430],
  [1270, 515],
  [1440, 465]
]

const NEAR_RIDGE: Point[] = [
  [0, 610],
  [120, 540],
  [230, 585],
  [360, 505],
  [480, 580],
  [600, 530],
  [720, 600],
  [850, 515],
  [980, 585],
  [1090, 520],
  [1210, 590],
  [1320, 535],
  [1440, 590]
]

export const FAR_MOUNTAINS = ridgePath(FAR_RIDGE)
export const FAR_CAPS = ridgeCaps(FAR_RIDGE, 0.3)
export const NEAR_MOUNTAINS = ridgePath(NEAR_RIDGE)
export const NEAR_CAPS = ridgeCaps(NEAR_RIDGE, 0.38)

const TIERS = [
  { top: 0.42, bottom: 0.94, half: 0.4 },
  { top: 0.2, bottom: 0.7, half: 0.31 },
  { top: 0, bottom: 0.44, half: 0.21 }
]

export function pineTiers(x: number, base: number, size: number) {
  return TIERS.map(({ top, bottom, half }) => {
    const apex = base - size + top * size
    const foot = base - size + bottom * size
    const h = half * size
    const d = foot - apex
    const sag = size * 0.035
    return {
      body: `M${x} ${apex} L${x + h} ${foot} Q${x} ${foot + sag} ${x - h} ${foot} Z`,
      rim: `M${x - h} ${foot} Q${x} ${foot + sag} ${x + h} ${foot} Q${x + h * 0.6} ${foot - d * 0.08} ${x} ${foot - d * 0.02} Q${x - h * 0.6} ${foot - d * 0.08} ${x - h} ${foot} Z`,
      cap: `M${x} ${apex} L${x + h * 0.55} ${apex + d * 0.55} Q${x + h * 0.4} ${apex + d * 0.7} ${x + h * 0.24} ${apex + d * 0.56} Q${x + h * 0.08} ${apex + d * 0.74} ${x - h * 0.08} ${apex + d * 0.58} Q${x - h * 0.3} ${apex + d * 0.72} ${x - h * 0.55} ${apex + d * 0.55} Z`
    }
  })
}

export function starPath(cx: number, cy: number, outer: number) {
  const inner = outer * 0.45
  return (
    Array.from({ length: 10 }, (_, i) => {
      const r = i % 2 ? inner : outer
      const angle = (Math.PI / 5) * i - Math.PI / 2
      return `${i ? 'L' : 'M'}${(cx + Math.cos(angle) * r).toFixed(2)} ${(cy + Math.sin(angle) * r).toFixed(2)}`
    }).join(' ') + ' Z'
  )
}
