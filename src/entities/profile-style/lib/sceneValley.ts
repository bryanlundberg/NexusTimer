import { range, type Point } from './geometry'
import { TURN, closedPath, tenths } from './sceneShapes'
import { seededRandom } from './seeded-random'

interface PillarSpot {
  x: number
  top: number
  width: number
  lit: number
}

export type Pillar = ReturnType<typeof shapePillar>

const HALF_TURN = 3.14
const BOTTOM = 262

const shapePillar = ({ x, top, width, lit }: PillarSpot, random: () => number) => {
  const edge = (side: number) => {
    let off = width * 0.34
    return range(10).map((step): Point => {
      off += width * 0.055 * (random() * 1.9) * (step < 3 ? 1.5 : 0.7)
      return [
        x + side * off + (random() - 0.5) * width * 0.07,
        top + (step / 9) ** 1.15 * (BOTTOM - top) + random() * 5
      ]
    })
  }
  const left = edge(-1)
  const right = edge(1)
  const crown = range(7).map((step): Point => {
    const place = step / 6
    return [
      x - width * 0.34 + place * width * 0.68,
      top - Math.sin(place * HALF_TURN) * width * 0.12 - random() * width * 0.09
    ]
  })

  const bright = lit > 0 ? right : left
  const strip = (from: number, size: number) => {
    const outer = bright.map(([edgeX, y], index): Point => [
      edgeX - lit * width * from * Math.abs(Math.sin(index * 1.7 + x)),
      y
    ])
    const inner = bright.map(([edgeX, y], index): Point => [
      edgeX - lit * width * (from + size * (0.25 + Math.abs(Math.sin(index * 2.1 + x)))),
      y
    ])
    return closedPath([...outer, ...inner.reverse()])
  }

  const cracks = range(3)
    .map((index) => {
      const crackX = x + (index / 2 - 0.5) * width * 0.5
      const crackY = top + 8 + random() * 26
      const upper = `l${tenths((random() - 0.5) * 6)} ${tenths(18 + random() * 26)}`
      const lower = `l${tenths((random() - 0.5) * 7)} ${tenths(20 + random() * 30)}`
      return `M${tenths(crackX)} ${tenths(crackY)}${upper}${lower}`
    })
    .join('')

  const treeCount = Math.max(3, Math.round(width / 9.5))
  const trees = range(treeCount).map((index) => {
    const place = (index + 0.3 + random() * 0.4) / treeCount
    const treeX = tenths(x + (place - 0.5) * width * 0.74)
    const treeY = tenths(top - Math.sin(place * HALF_TURN) * width * 0.1 + 4)
    return `translate(${treeX} ${treeY}) scale(${(width * (0.018 + random() * 0.022)).toFixed(2)})`
  })

  return {
    body: closedPath([...crown, ...right, ...[...left].reverse()]),
    rim: strip(0, 0.075),
    glow: strip(0.02, 0.3),
    cracks,
    trees
  }
}

export const buildValley = (seed: string, width: number) => {
  const random = seededRandom(`moon:${seed}`)
  const center = width / 2
  const isWide = width > 500
  const side = random() > 0.5 ? 1 : -1
  const moon = { x: center + side * (isWide ? 120 : 44), y: 74, radius: isWide ? 96 : 88 }

  const spotAt = (x: number, top: number, pillarWidth: number): PillarSpot => ({
    x: center + x,
    top,
    width: pillarWidth,
    lit: center + x < moon.x ? 1 : -1
  })
  const farSpots = (
    isWide ? [-420, -346, -262, -180, -60, 20, 226, 300, 372, 450] : [-178, -122, -60, 74, 130, 186]
  ).map((x) => spotAt(x + random() * 14, 72 + random() * 54, 28 + random() * 16))
  const middleSpots = (isWide ? [-386, -226, -118, 214, 338, 428] : [-152, -92, 104, 158]).map((x) =>
    spotAt(x + random() * 16, 44 + random() * 58, 42 + random() * 18)
  )
  const nearSpots = (isWide ? [-456, -306, 278, 470] : [-184, 188]).map((x, index) =>
    spotAt(x, 22 + (index % 2) * 24 + random() * 16, 84 + random() * 18)
  )

  const flock = range(9)
    .map((index) => {
      const size = 3.6 + random() * 3
      const x = moon.x - side * (30 + index * 8) + random() * 12 - size * 2
      const y = 26 + Math.abs(index - 3) * 5 + random() * 5
      const wing = `q${tenths(size)} ${tenths(-size)} ${tenths(size * 2)} 0`
      const under = `q${tenths(-size)} ${tenths(-size * 0.4)} ${tenths(-size * 2)} ${tenths(size * 0.75)}`
      const back = `q${tenths(-size)} ${tenths(-size * 1.1)} ${tenths(-size * 2)} ${tenths(-size * 0.75)}`
      return `M${tenths(x)} ${tenths(y)}${wing}${wing}${under}${back}Z`
    })
    .join('')

  const stars = range(Math.round(width / 9)).map(() => ({
    x: tenths(random() * width),
    y: tenths(random() * 100),
    radius: tenths(0.4 + random() ** 3 * 1.2),
    opacity: tenths(0.4 + random() * 0.6)
  }))

  const seas = range(8).map((index) => {
    const direction = random() * TURN
    const distance = random() ** 0.6 * 72
    const size = 10 + random() * 18
    return closedPath(
      range(30).map((step): Point => {
        const angle = (step / 30) * TURN
        const radius = size * (1 + 0.2 * Math.sin(angle * 3 + index) + 0.1 * Math.sin(angle * 5 + direction))
        return [
          moon.x + distance * Math.cos(direction) + radius * 1.2 * Math.cos(angle),
          moon.y + distance * Math.sin(direction) + radius * 0.85 * Math.sin(angle)
        ]
      })
    )
  })

  const craters = range(12).map((index) => {
    const angle = index * 2.4
    const distance = 14 + index * 6.2
    return {
      x: tenths(moon.x + distance * Math.cos(angle)),
      y: tenths(moon.y + distance * Math.sin(angle)),
      radius: tenths(2 + random() * 5)
    }
  })

  const layers = [farSpots, middleSpots, nearSpots].map((spots, layer) => ({
    pillars: spots.map((spot) => shapePillar(spot, random)),
    mist: range(Math.ceil(width / 70) + 1).map((index) => ({
      x: tenths(index * 72 + random() * 40 - 10),
      y: tenths(142 + layer * 24 + random() * 26),
      radiusX: tenths(70 + random() * 60),
      radiusY: tenths(9 + random() * 10 + layer * 2)
    }))
  }))

  return { moon, flock, stars, seas, craters, layers }
}
