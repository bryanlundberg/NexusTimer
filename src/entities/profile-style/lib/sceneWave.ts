import { range, type Point } from './geometry'
import { smoothPoints, tenths } from './sceneShapes'
import { seededRandom } from './seeded-random'

export type Breaker = ReturnType<typeof buildSea>['breaker']

export const WAVE_BACK = smoothPoints(
  [
    [-190, 262],
    [-140, 214],
    [-96, 152],
    [-52, 92],
    [6, 44],
    [74, 15],
    [146, 10],
    [206, 30],
    [240, 66],
    [250, 100]
  ],
  9
)

export const WAVE_FACE = smoothPoints(
  [
    [212, 262],
    [146, 240],
    [98, 204],
    [76, 160],
    [80, 112],
    [106, 76],
    [144, 58],
    [184, 58],
    [218, 76],
    [250, 100]
  ],
  9
)

const LAST = WAVE_BACK.length - 1

export const swell = (width: number, y: number, height: number, order: number) =>
  range(Math.ceil(width / 10) + 6).map((step): Point => {
    const x = step * 10 - 20
    const peak = Math.sin(x / (46 - order * 5) + order * 2.3 + height)
    return [x, y - height * (1 - Math.abs(peak)) ** 1.5 - 6 * Math.sin(x / 90 + order)]
  })

export const buildSea = (seed: string, width: number) => {
  const random = seededRandom(`wave:${seed}`)

  const foam = (from: number, points: readonly Point[], growth: number) => {
    const length = (LAST - from) * 1.5
    return range(Math.round(length)).map((index) => {
      const [x, y] = points[Math.min(LAST, Math.floor(from + index / 1.5))]
      return {
        x: x + (random() - 0.5) * 9,
        y: y + (random() - 0.5) * 9,
        radius: (3.5 + random() * 5) * (0.45 + (index / length) * growth)
      }
    })
  }

  const bubbles = [...foam(31, WAVE_BACK, 1.35), ...foam(52, WAVE_FACE, 1.1)]
  const claws = range(15).map((index) => {
    const [x, y] = WAVE_FACE[Math.min(LAST, 50 + Math.round(index * 2.25))]
    return {
      x,
      y,
      length: 13 + (index / 14) * 15 + random() * 9,
      lean: tenths(26 - index * 6 + (random() - 0.5) * 22)
    }
  })
  const isMirrored = random() > 0.5
  const spray = range(34).map(() => {
    const place = random()
    return {
      x: tenths(150 + place * 150 + random() * 20),
      y: tenths(-6 + place * 90 + (random() - 0.7) * 60),
      radius: tenths(0.7 + random() ** 2 * 3)
    }
  })
  const clouds = range(width > 500 ? 9 : 4).map(() => {
    const x = random() * width
    const y = 24 + random() * 90
    const length = 50 + random() * 90
    return `M${tenths(x)} ${tenths(y)}h${tenths(length)}M${tenths(x + 24)} ${tenths(y + 7)}h${tenths(length * 0.7)}M${tenths(x - 20)} ${tenths(y + 14)}h${tenths(length * 0.8)}`
  })

  return { breaker: { bubbles, claws, spray }, isMirrored, clouds }
}
