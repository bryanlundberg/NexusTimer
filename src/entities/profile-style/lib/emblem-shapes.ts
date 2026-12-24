import type { StyleEmblem } from '../model/types'

type Point = readonly [number, number]

export type FacetTone = 'lit' | 'flat' | 'dim'

export interface EmblemFacet {
  d: string
  stage: 1 | 2 | 3
  tone: FacetTone
}

export interface EmblemShape {
  center: Point
  body: string
  facets: EmblemFacet[]
  core: string
}

const poly = (points: readonly Point[]) => `M${points.map(([x, y]) => `${+x.toFixed(2)} ${+y.toFixed(2)}`).join('L')}Z`

const mix = (a: Point, b: Point, t: number): Point => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]

const around = (cx: number, cy: number, radius: number, degrees: number): Point => {
  const angle = ((degrees - 90) * Math.PI) / 180
  return [cx + radius * Math.cos(angle), cy + radius * Math.sin(angle)]
}

const diamond = (cx: number, cy: number, rx: number, ry: number) =>
  poly([
    [cx, cy - ry],
    [cx + rx, cy],
    [cx, cy + ry],
    [cx - rx, cy]
  ])

const cube = (): EmblemShape => {
  const [top, upperRight, lowerRight, bottom, lowerLeft, upperLeft] = [0, 60, 120, 180, 240, 300].map((degrees) =>
    around(12, 12, 10.6, degrees)
  )
  const center: Point = [12, 12]
  const midLeft = mix(upperLeft, lowerLeft, 0.5)
  const midRight = mix(upperRight, lowerRight, 0.5)
  const midFront = mix(center, bottom, 0.5)
  return {
    center,
    body: poly([top, upperRight, lowerRight, bottom, lowerLeft, upperLeft]),
    facets: [
      { stage: 1, tone: 'flat', d: poly([midLeft, midFront, bottom, lowerLeft]) },
      { stage: 1, tone: 'dim', d: poly([midRight, midFront, bottom, lowerRight]) },
      { stage: 2, tone: 'flat', d: poly([upperLeft, center, midFront, midLeft]) },
      { stage: 2, tone: 'dim', d: poly([upperRight, center, midFront, midRight]) },
      { stage: 3, tone: 'lit', d: poly([top, upperRight, center, upperLeft]) }
    ],
    core: diamond(12, 6.7, 5, 2.9)
  }
}

const pyraminx = (): EmblemShape => {
  const apex: Point = [12, 1.6]
  const left: Point = [1.2, 20.6]
  const right: Point = [22.8, 20.6]
  const foot = mix(left, right, 0.5)
  const level = (t: number) => ({ l: mix(apex, left, t), r: mix(apex, right, t), c: mix(apex, foot, t) })
  const upper = level(0.37)
  const lower = level(0.69)
  return {
    center: [12, 14.2],
    body: poly([apex, right, left]),
    facets: [
      { stage: 1, tone: 'flat', d: poly([lower.l, lower.c, foot, left]) },
      { stage: 1, tone: 'dim', d: poly([lower.r, lower.c, foot, right]) },
      { stage: 2, tone: 'flat', d: poly([upper.l, upper.c, lower.c, lower.l]) },
      { stage: 2, tone: 'dim', d: poly([upper.r, upper.c, lower.c, lower.r]) },
      { stage: 3, tone: 'lit', d: poly([apex, upper.c, upper.l]) },
      { stage: 3, tone: 'flat', d: poly([apex, upper.r, upper.c]) }
    ],
    core: poly([
      [12, 9.4],
      [16, 16.6],
      [8, 16.6]
    ])
  }
}

const megaminx = (): EmblemShape => {
  const outer = [0, 1, 2, 3, 4].map((index) => around(12, 12.7, 11.2, index * 72))
  const inner = [0, 1, 2, 3, 4].map((index) => around(12, 12.7, 5.6, index * 72))
  const side = (index: number) => poly([outer[index], outer[(index + 1) % 5], inner[(index + 1) % 5], inner[index]])
  return {
    center: [12, 12.7],
    body: poly(outer),
    facets: [
      { stage: 1, tone: 'dim', d: side(2) },
      { stage: 2, tone: 'dim', d: side(1) },
      { stage: 2, tone: 'flat', d: side(3) },
      { stage: 3, tone: 'flat', d: side(0) },
      { stage: 3, tone: 'lit', d: side(4) },
      { stage: 3, tone: 'lit', d: poly(inner) }
    ],
    core: poly([0, 1, 2, 3, 4].map((index) => around(12, 12.7, 3.5, index * 72)))
  }
}

const skewb = (): EmblemShape => {
  const [a, b] = [2, 22]
  const mid = 12
  return {
    center: [12, 12],
    body: poly([
      [a, a],
      [b, a],
      [b, b],
      [a, b]
    ]),
    facets: [
      {
        stage: 1,
        tone: 'flat',
        d: poly([
          [a, mid],
          [mid, b],
          [a, b]
        ])
      },
      {
        stage: 1,
        tone: 'dim',
        d: poly([
          [b, mid],
          [b, b],
          [mid, b]
        ])
      },
      {
        stage: 2,
        tone: 'lit',
        d: poly([
          [a, a],
          [mid, a],
          [a, mid]
        ])
      },
      {
        stage: 2,
        tone: 'flat',
        d: poly([
          [b, a],
          [b, mid],
          [mid, a]
        ])
      },
      {
        stage: 3,
        tone: 'lit',
        d: poly([
          [mid, a],
          [mid, b],
          [a, mid]
        ])
      },
      {
        stage: 3,
        tone: 'flat',
        d: poly([
          [mid, a],
          [b, mid],
          [mid, b]
        ])
      }
    ],
    core: diamond(12, 12, 4.4, 4.4)
  }
}

const square1 = (): EmblemShape => {
  const [a, b, c] = [2, 22, 12]
  const half = 10 * Math.tan(Math.PI / 12)
  const lo = c - half
  const hi = c + half
  const center: Point = [c, c]
  return {
    center,
    body: poly([
      [a, a],
      [b, a],
      [b, b],
      [a, b]
    ]),
    facets: [
      { stage: 1, tone: 'flat', d: poly([center, [lo, b], [a, b], [a, hi]]) },
      { stage: 1, tone: 'dim', d: poly([center, [hi, b], [lo, b]]) },
      { stage: 1, tone: 'dim', d: poly([center, [b, hi], [b, b], [hi, b]]) },
      { stage: 2, tone: 'lit', d: poly([center, [a, hi], [a, lo]]) },
      { stage: 2, tone: 'flat', d: poly([center, [b, lo], [b, hi]]) },
      { stage: 3, tone: 'lit', d: poly([center, [a, lo], [a, a], [lo, a]]) },
      { stage: 3, tone: 'flat', d: poly([center, [lo, a], [hi, a]]) },
      { stage: 3, tone: 'flat', d: poly([center, [hi, a], [b, a], [b, lo]]) }
    ],
    core: diamond(12, 12, 3.4, 3.4)
  }
}

const clock = (): EmblemShape => {
  const circle = (cx: number, cy: number, r: number) =>
    `M${+(cx - r).toFixed(2)} ${+cy.toFixed(2)}a${r} ${r} 0 1 1 ${2 * r} 0a${r} ${r} 0 1 1 ${-2 * r} 0Z`
  const dial = (column: number, row: number): EmblemFacet => ({
    stage: (3 - row) as 1 | 2 | 3,
    tone: row === 0 ? 'lit' : row === 1 ? 'flat' : 'dim',
    d: circle(6 + column * 6, 6 + row * 6, 2.5)
  })
  return {
    center: [12, 12],
    body: circle(12, 12, 11),
    facets: [0, 1, 2].flatMap((row) => [0, 1, 2].map((column) => dial(column, row))),
    core: circle(12, 12, 1.6)
  }
}

export const EMBLEM_SHAPES: Record<Exclude<StyleEmblem, 'none'>, EmblemShape> = {
  cube: cube(),
  pyraminx: pyraminx(),
  megaminx: megaminx(),
  skewb: skewb(),
  square1: square1(),
  clock: clock()
}
