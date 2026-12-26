import { rounded } from './contour'
import { CENTER, polar, polygon, range, type Point } from './geometry'
import { seededRandom } from './seeded-random'

const COUNT = 21
const LOST = 15
const LOOSE = 3
const RIM = 61.4
const INNER_RIM = 40.5

const cutCell = (cell: Point[], [middleX, middleY]: Point, [normalX, normalY]: Point) => {
  const sideOf = ([x, y]: Point) => (x - middleX) * normalX + (y - middleY) * normalY
  return cell.flatMap((point, index): Point[] => {
    const next = cell[(index + 1) % cell.length]
    const [here, there] = [sideOf(point), sideOf(next)]
    const share = here / (here - there)
    const crossing: Point[] =
      here * there < 0 ? [[point[0] + (next[0] - point[0]) * share, point[1] + (next[1] - point[1]) * share]] : []
    return here <= 0 ? [point, ...crossing] : crossing
  })
}

const roughen = ([sourceX, sourceY]: Point): Point => {
  const x = sourceX + 0.8 * Math.sin(sourceY * 0.9 + sourceX * 0.3) + 0.55 * Math.sin(sourceY * 2.3 - sourceX * 0.7)
  const y = sourceY + 0.8 * Math.sin(sourceX * 0.8 - sourceY * 0.4 + 2) + 0.55 * Math.sin(sourceX * 2.1 + sourceY * 0.9)
  const reach = Math.max(1, INNER_RIM / Math.hypot(x - CENTER, y - CENTER))
  return [CENTER + (x - CENTER) * reach, CENTER + (y - CENTER) * reach]
}

const onRim = ([x, y]: Point) => Math.hypot(x - CENTER, y - CENTER) > RIM - 0.1

const crackle = (cell: Point[]) =>
  cell.flatMap((point, index) => {
    const next = cell[(index + 1) % cell.length]
    const [dx, dy] = [next[0] - point[0], next[1] - point[1]]
    const steps = Math.max(1, Math.round(Math.hypot(dx, dy) / 1.7))
    return range(onRim(point) && onRim(next) ? 1 : steps).map((step) =>
      roughen([point[0] + (dx * step) / steps, point[1] + (dy * step) / steps])
    )
  })

const breakRing = (seed: string) => {
  const random = seededRandom(seed)
  const sites = range(COUNT).map((index) =>
    polar(index % 2 ? 46 + random() * 3 : 57 + random() * 5, index * (360 / COUNT) + random() * 9)
  )
  const outlines = sites.map((site) => {
    const seam = 0.95 + random() * 0.35
    const cell = sites.reduce<Point[]>(
      (rest, other) => {
        if (other === site) return rest
        const [dx, dy] = [other[0] - site[0], other[1] - site[1]]
        const length = Math.hypot(dx, dy)
        const normal: Point = [dx / length, dy / length]
        const middle: Point = [(site[0] + other[0]) / 2 - normal[0] * seam, (site[1] + other[1]) / 2 - normal[1] * seam]
        return cutCell(rest, middle, normal)
      },
      range(60).map((step) => polar(RIM, step * 6))
    )
    return polygon(crackle(cell))
  })
  return sites.map(([x, y], index) => ({
    index,
    x: rounded(x),
    y: rounded(y),
    dx: x - CENTER,
    dy: y - CENTER,
    outline: outlines[index],
    lost: index === LOST,
    loose: index === LOOSE,
    tint: index === LOST ? 0 : rounded(0.04 + random() * 0.14)
  }))
}

export const CERAMIC_SHARDS = breakRing('kintsugi-4')
