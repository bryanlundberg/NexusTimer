import { linePath, rounded, smoothPath } from './contour'
import { CENTER, polar, range, type Point } from './geometry'

const SCALE = 1.22
const SWIM_RADIUS = 53

const onFish = ([along, across]: Point): Point =>
  polar(SWIM_RADIUS + across * SCALE, CENTER - ((along * SCALE) / SWIM_RADIUS) * (180 / Math.PI))

const fishPath = (points: readonly Point[], closed = true) => smoothPath(points.map(onFish), closed)

const flip = (points: readonly Point[]) => points.map(([along, across]): Point => [along, -across]).reverse()

const FLANK: Point[] = [
  [2, 3.8],
  [7, 6.1],
  [15, 7.4],
  [26, 7.7],
  [40, 6.6],
  [54, 4.6],
  [66, 2.7],
  [76, 1.8]
]
const SIDE_FIN: Point[] = [
  [14, 6.4],
  [17, 10.6],
  [25, 14.6],
  [34, 15],
  [33, 11.8],
  [28, 9],
  [22, 6.6]
]
const REAR_FIN: Point[] = [
  [48, 4.8],
  [53, 8.6],
  [60, 10],
  [62, 7.6],
  [58, 3.8]
]
const SIDE_FIN_RAYS: Point[][] = [
  [
    [17, 7.4],
    [23, 11.8],
    [30, 14.2]
  ],
  [
    [18, 7],
    [25, 10.6],
    [32, 12.8]
  ],
  [
    [19, 7],
    [26, 9.4],
    [30, 11]
  ]
]

export const KOI_BODY = fishPath([[0, 0], ...FLANK, ...flip(FLANK)])

export const KOI_FINS = [REAR_FIN, flip(REAR_FIN), SIDE_FIN, flip(SIDE_FIN)].map((fin) => fishPath(fin))

export const KOI_FIN_RAYS = SIDE_FIN_RAYS.flatMap((ray) => [ray, flip(ray)]).map((ray) => fishPath(ray, false))

export const KOI_TAIL = fishPath([
  [73, 1.8],
  [82, 4],
  [92, 8.6],
  [104, 11.4],
  [113, 11],
  [105, 6.6],
  [98, 1.4],
  [103, -3],
  [110, -7.4],
  [101, -8.4],
  [90, -6],
  [81, -3.4],
  [73, -1.8]
])

export const KOI_TAIL_RAYS = [
  [92, 6, 107, 10.4],
  [90, 4, 102, 7],
  [88, 1.6, 98, 3],
  [88, -1, 99, -2],
  [89, -3, 104, -6.4]
]
  .map(([bendAlong, bendAcross, along, across]) =>
    fishPath(
      [
        [76, bendAcross / 6],
        [bendAlong, bendAcross],
        [along, across]
      ],
      false
    )
  )
  .join('')

export const KOI_SCALES = range(12)
  .flatMap((column) =>
    range(4).map((row) => {
      const along = 21 + column * 4 + (row % 2) * 2
      const across = -4.6 + row * 3.05
      const [bendX, bendY] = onFish([along + 3.4, across])
      const [x, y] = onFish([along, across + 1.5])
      return `${linePath([onFish([along, across - 1.5])])}Q${rounded(bendX)} ${rounded(bendY)} ${rounded(x)} ${rounded(y)}`
    })
  )
  .join('')

export const KOI_SHADE = fishPath([
  [0, -9],
  [14, -5.6],
  [30, -5.4],
  [50, -3.4],
  [76, -1],
  [76, -9],
  [40, -12]
])

export const KOI_SHINE = fishPath(
  [
    [6, 4.6],
    [16, 5.6],
    [28, 5.7],
    [44, 4.4]
  ],
  false
)

export const KOI_BACK_FIN = fishPath([
  [20, 0],
  [27, 1.7],
  [38, 1.5],
  [49, 0],
  [38, -0.8],
  [27, -0.8]
])

export const KOI_EYES = [4.6, -4.6].map((across) => {
  const [x, y] = onFish([6.6, across])
  return {
    x: rounded(x),
    y: rounded(y),
    barbel: fishPath(
      [
        [1.4, across * 0.6],
        [-1.6, across * 0.95],
        [-3.4, across * 0.8]
      ],
      false
    )
  }
})

const patches = (shapes: readonly (readonly Point[])[]) => shapes.map((shape) => fishPath(shape))

export const KOI_BLOTCHES = patches([
  [
    [3, -9],
    [6, 2],
    [11, 4],
    [17, 1],
    [18, -5],
    [14, -10]
  ],
  [
    [24, 9],
    [22, 2],
    [28, -2],
    [36, 0],
    [42, 3],
    [40, 9]
  ],
  [
    [46, -9],
    [45, -2],
    [50, 1],
    [57, -1],
    [60, -8]
  ],
  [
    [64, 5],
    [65, -1],
    [72, -2],
    [76, 4]
  ]
])

export const KOI_SADDLES = patches([
  [
    [2, 9],
    [4, 0],
    [10, -3],
    [15, 1],
    [16, 9]
  ],
  [
    [21, -9],
    [22, -1],
    [29, 3],
    [35, -1],
    [36, -9]
  ],
  [
    [41, 9],
    [43, 1],
    [51, -1],
    [56, 3],
    [55, 9]
  ],
  [
    [62, -5],
    [66, 1],
    [73, 0],
    [74, -5]
  ]
])
