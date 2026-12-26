import { range, type Point } from './geometry'
import { TURN, closedPath, openPath, smoothPoints, tenths } from './sceneShapes'
import { seededRandom } from './seeded-random'

interface Swimmer {
  x: number
  y: number
  turn: number
  bend: number
  size: number
  kind: number
}

export type KoiFish = ReturnType<typeof shapeFish>

const JOINTS = 26

const GIRTH: readonly Point[] = [
  [0, 0],
  [0.03, 5.5],
  [0.1, 10],
  [0.22, 13.4],
  [0.36, 13.6],
  [0.55, 10],
  [0.74, 5.6],
  [0.9, 3],
  [1, 2.4]
]

const girthAt = (place: number) => {
  const index = Math.max(
    1,
    GIRTH.findIndex(([at]) => at >= place)
  )
  const [fromPlace, fromGirth] = GIRTH[index - 1]
  const [toPlace, toGirth] = GIRTH[index]
  return fromGirth + ((toGirth - fromGirth) * (place - fromPlace)) / (toPlace - fromPlace)
}

const buildSpine = (bend: number) => {
  let x = 52
  let y = 0
  return range(JOINTS + 1).map((joint) => {
    const angle = ((180 + bend * (joint / JOINTS) ** 1.5 - bend * 0.35) * Math.PI) / 180
    if (joint) {
      x += Math.cos(angle) * 3.7
      y += Math.sin(angle) * 3.7
    }
    return { x, y, angle }
  })
}

const shapeFish = ({ x, y, turn, bend, size, kind }: Swimmer, index: number, random: () => number) => {
  const spine = buildSpine(bend)

  const tip = (place: number, back: number, off: number): Point => {
    const joint = spine[Math.round(place * JOINTS)]
    const cos = Math.cos(joint.angle)
    const sin = Math.sin(joint.angle)
    return [joint.x + cos * back + sin * off, joint.y + sin * back - cos * off]
  }
  const at = (place: number, off: number) => tip(place, 0, off)
  const flank = (side: number, amount = 1) =>
    range(JOINTS + 1).map((joint) => at(joint / JOINTS, side * amount * girthAt(joint / JOINTS)))

  const fin = (side: number, place: number, length: number, spread: number) =>
    closedPath(
      smoothPoints(
        [
          at(place, side * girthAt(place) * 0.8),
          tip(place, length * 0.25, side * (spread * 0.85)),
          tip(place, length * 0.75, side * spread),
          tip(place, length, side * spread * 0.72),
          tip(place, length * 0.72, side * girthAt(place) * 0.9),
          at(place + 0.1, side * girthAt(place) * 0.7)
        ],
        5
      )
    )

  const tail = closedPath(
    smoothPoints(
      [
        at(1, 2),
        tip(1, 13, 9),
        tip(1, 34, 17),
        tip(1, 40, 13),
        tip(1, 25, 1),
        tip(1, 38, -9),
        tip(1, 33, -14),
        tip(1, 12, -8),
        at(1, -2)
      ],
      5
    )
  )

  const finRays = [
    [21, 25],
    [26, 20],
    [15, 28]
  ].flatMap(([length, spread]) =>
    [1, -1].map((side) => openPath([at(0.2, side * 11), tip(0.2, length, side * spread)]))
  )
  const tailRays = [13, 6, -5, -11].map((off) => openPath([at(1, off * 0.15), tip(1, 33, off)]))

  const patches = [0.13, 0.4, 0.66, 0.9].map((place, patch) => {
    const [centerX, centerY] = at(place, (random() - 0.5) * 11)
    return closedPath(
      range(14).map((step): Point => {
        const angle = (step / 14) * TURN
        const wobble = 1 + 0.22 * Math.sin(angle * 3 + place * 20) + 0.12 * Math.sin(angle * 5 + index)
        const radius = (patch === 0 ? 8.5 : 12) * wobble
        return [centerX + radius * 1.05 * Math.cos(angle), centerY + radius * 0.95 * Math.sin(angle)]
      })
    )
  })

  const dorsal = closedPath(
    smoothPoints(
      [at(0.26, 0), at(0.36, 3.4), at(0.52, 2.6), at(0.68, 0.4), at(0.52, -1.4), at(0.36, -1.2), at(0.26, 0)],
      4
    )
  )

  return {
    x,
    y,
    kind,
    transform: `translate(${tenths(x)} ${tenths(y)}) rotate(${tenths(turn)}) scale(${size})`,
    body: closedPath([...flank(1), ...flank(-1).reverse()]),
    fins: [tail, fin(1, 0.18, 27, 32), fin(-1, 0.18, 27, 32), fin(1, 0.62, 13, 13), fin(-1, 0.62, 13, 13)],
    rays: [...finRays, ...tailRays].join(''),
    patches,
    shadow: openPath(flank(-1, 0.86)),
    dorsal,
    shine: openPath(flank(1, 0.5).slice(3, 18)),
    eyes: [1, -1].map((side) => at(0.08, side * 6.6)),
    whiskers: [1, -1].map((side) => openPath([at(0, side * 1.5), tip(0, -5, side * 6)])).join('')
  }
}

export const buildPond = (seed: string, width: number) => {
  const random = seededRandom(`koi:${seed}`)
  const center = width / 2
  const isWide = width > 500
  const way = random() > 0.5 ? 1 : -1

  const swimmers: Swimmer[] = [
    { x: center - 118, y: 88, turn: -way * 90 - 8, bend: way * 62, size: 1.34, kind: 0 },
    { x: center + 124, y: 92, turn: way * 90 - 8, bend: way * 62, size: 1.3, kind: 1 },
    ...(isWide
      ? [
          { x: center - 330, y: 74, turn: 24, bend: 50, size: 1.15, kind: 2 },
          { x: center - 238, y: 178, turn: 196, bend: -44, size: 0.92, kind: 1 },
          { x: center + 316, y: 150, turn: -28, bend: -56, size: 1.2, kind: 0 },
          { x: center + 246, y: 38, turn: 168, bend: 40, size: 0.78, kind: 2 }
        ]
      : [{ x: center + 14, y: 22, turn: way > 0 ? 6 : 184, bend: way * 34, size: 0.74, kind: 2 }])
  ]
  const spots = [
    [center - 186, 12, 44],
    [center - 190, 172, 34],
    [center + 190, 8, 38],
    [center + 184, 178, 46],
    ...(isWide
      ? [
          [center - 440, 196, 56],
          [center - 408, 20, 36],
          [center + 420, 44, 50],
          [center + 350, 226, 38],
          [center + 80, 236, 40]
        ]
      : [])
  ]

  const ripple = Math.floor(random() * 90)
  const fishes = swimmers.map((swimmer, index) => shapeFish(swimmer, index, random))
  const pads = spots.map(([x, y, size]) => ({ x: tenths(x), y, scale: tenths(size / 40), turn: random() * 360 }))
  const lilies = spots
    .filter((_, index) => index % 3 === 0)
    .map(([x, y]) => ({ x: tenths(x + (x < center ? 18 : -20)), y: y + 14 }))

  return { ripple, fishes, pads, lilies }
}
