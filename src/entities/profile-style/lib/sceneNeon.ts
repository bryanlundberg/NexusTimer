import { range, type Point } from './geometry'
import { closedPath, openPath, tenths } from './sceneShapes'
import { seededRandom } from './seeded-random'
import type { AccentVar } from './shades'

export const NEON_TONES: readonly AccentVar[] = ['--st-a', '--st-b', '--st-d', '--st-c']
export const HORIZON = 152

export type NeonSign = ReturnType<typeof buildStreet>['signs'][number]
export type NeonBuilding = ReturnType<typeof buildStreet>['buildings'][number]

const CURB = -16

export const buildStreet = (seed: string, width: number) => {
  const random = seededRandom(`neon:${seed}`)
  const center = width / 2
  const isWide = width > 500
  const spread = isWide ? 1.55 : 1

  const wall = (side: number, depth: number, height: number): Point => [
    center + (side * 34 * spread) / depth,
    HORIZON - height / depth
  ]

  const towerCount = Math.round(width / 17)
  const towers = range(towerCount).map((index) => {
    const x = (index / towerCount) * width
    const middle = 1 - Math.min(1, Math.abs(x - center) / 190)
    return { x, width: 15 + random() * 16, height: 40 + random() * 66 + middle * 26 }
  })

  const blocks = [-1, 1].flatMap((side) => {
    let depth = 1
    return range(isWide ? 7 : 6).map((order) => {
      const from = depth
      depth *= isWide ? 0.72 : 0.7
      return {
        side,
        order,
        near: from * 0.97,
        far: depth,
        height: (64 + random() * 62) * (order > 3 ? 0.62 : 1),
        tone: random()
      }
    })
  })

  const signs = blocks.flatMap(({ side, order, near, far, height }) =>
    range(order % 2 || !order ? 1 : 2).map((slot) => {
      const depth = far + (near - far) * (slot ? 0.12 + random() * 0.2 : 0.62 + random() * 0.25)
      const size = Math.min(19, (6.2 + random() * 2.4) / depth)
      const count = 2 + Math.floor(random() * 3)
      const [wallX] = wall(side, depth, 0)
      const lowest = HORIZON - 12 / depth - size * 1.32 * count
      const highest = 8 + random() * 14
      const y = Math.max(highest, Math.min(lowest, HORIZON - (height * (0.4 + random() * 0.55)) / depth))
      return {
        x: wallX - side * size * 0.8,
        y,
        size,
        count,
        depth,
        hue: NEON_TONES[(order + slot * 2 + (side > 0 ? 1 : 0)) % 4],
        isRound: slot === 1 && random() > 0.6
      }
    })
  )

  const skyline = towers
    .map(({ x, width: towerWidth, height }) => {
      const roof = `h${tenths(towerWidth * 0.4)}v-7h2v7h${tenths(towerWidth * 0.6)}`
      return `M${tenths(x)} 180V${tenths(HORIZON - height)}${roof}V180Z`
    })
    .join('')

  const skylineWindows = towers
    .flatMap(({ x, width: towerWidth, height }) =>
      range(Math.floor(height / 9)).map(
        (row) =>
          `M${tenths(x + 3)} ${tenths(HORIZON - height + 6 + row * 9)}h${tenths(3 + random() * (towerWidth - 6))}`
      )
    )
    .join('')

  const buildings = [...blocks]
    .sort((left, right) => left.order - right.order)
    .map(({ side, near, far, height, tone }) => {
      const isWarm = tone > 0.5
      const outside = center + side * (center + 30)
      const nearTop = wall(side, near, height)
      const farTop = wall(side, far, height)
      const along = (place: number) => 1 / (1 / near + (1 / far - 1 / near) * place)
      const panel = (from: number, to: number, bottom: number, top: number) =>
        closedPath([wall(side, from, bottom), wall(side, to, bottom), wall(side, to, top), wall(side, from, top)])

      const windows = range(Math.floor(height / 9))
        .flatMap((row) =>
          range(2)
            .filter(() => random() > 0.42)
            .map((column) => {
              const from = along(0.08 + column * 0.44 + random() * 0.08)
              const to = along(0.3 + column * 0.44 + random() * 0.18)
              const bottom = height - 5 - (isWarm ? 2 : 0) - row * 9
              return panel(from, to, bottom, bottom - 2.4)
            })
        )
        .join('')

      const shops = range(4)
        .map((slot) => panel(along(0.06 + slot * 0.23), along(0.25 + slot * 0.23), 1.6, slot === 2 ? -15 : -9))
        .join('')

      return {
        tone: Math.floor(tone * 4),
        isWarm,
        side: closedPath([
          nearTop,
          farTop,
          [outside, farTop[1]],
          [outside, 250],
          wall(side, far, CURB),
          wall(side, near, CURB)
        ]),
        facade: closedPath([nearTop, farTop, wall(side, far, CURB), wall(side, near, CURB)]),
        shops,
        awning: panel(near, far, 5, 2.4),
        tube: openPath([wall(side, near, 2.4), wall(side, far, 2.4)]),
        windows
      }
    })

  const reflections = signs.map(({ x, size, depth, hue }) => {
    const across = tenths(size * 1.4)
    const drift = `l${tenths((center - x) * 0.06)} ${tenths(34 + size * 3)}`
    return {
      hue,
      d: `M${tenths(x - size * 0.7)} ${tenths(HORIZON + 17 / depth)}h${across}${drift}h${-across}Z`
    }
  })

  const glints = range(Math.round(width / 12))
    .map(() => {
      const y = HORIZON + 24 + random() ** 1.4 * 66
      const half = (y - HORIZON) * 2.1 * spread
      const length = 4 + random() * (y - HORIZON) * 0.5
      return `M${tenths(center + (random() * 2 - 1) * half)} ${tenths(y)}h${tenths(length)}`
    })
    .join('')

  const wires = [0.28, 0.46]
    .map((depth, index) => {
      const [fromX, fromY] = wall(-1, depth, 30 + index * 16)
      const [toX, toY] = wall(1, depth, 36 + index * 12)
      const sag = `${tenths(center + 10)} ${tenths(fromY + 26 - index * 10)}`
      return `M${tenths(fromX)} ${tenths(fromY)}Q${sag} ${tenths(toX)} ${tenths(toY)}`
    })
    .join('')

  const rain = range(Math.round(width / 4.4))
    .map(() => {
      const length = 8 + random() * 24
      const x = tenths(random() * width * 1.05)
      const y = tenths(random() * 230 - 10)
      return `M${x} ${y}l${tenths(-length * 0.22)} ${tenths(length)}`
    })
    .join('')

  const street = closedPath([wall(-1, 1, CURB), wall(1, 1, CURB), wall(1, 0.1, CURB), wall(-1, 0.1, CURB)])

  return { spread, skyline, skylineWindows, buildings, signs, reflections, street, glints, wires, rain }
}
