import { lerp, range, type Point } from './geometry'

interface CellOptions {
  random: () => number
  width: number
  size: number
  tightness: number
  digits: 0 | 1
}

const clipToNearest = (shape: readonly Point[], [x, y]: Point, [otherX, otherY]: Point): Point[] => {
  const [dx, dy] = [otherX - x, otherY - y]
  const sideOf = ([px, py]: Point) => (px - (x + otherX) / 2) * dx + (py - (y + otherY) / 2) * dy
  return shape.flatMap((point, index) => {
    const previous = shape[(index + shape.length - 1) % shape.length]
    const side = sideOf(point)
    const previousSide = sideOf(previous)
    const crossing: Point[] =
      side < 0 !== previousSide < 0 ? [lerp(previous, point, previousSide / (previousSide - side))] : []
    return side < 0 ? [...crossing, point] : crossing
  })
}

const ripple = ([x, y]: Point): Point => [
  x + 14 * Math.sin(y / 29) + 5 * Math.sin(y / 11 + x / 40),
  y * 0.8 + 9 * Math.sin(x / 38) + 3 * Math.sin(x / 12) + 20
]

const softOutline = (points: readonly Point[], digits: 0 | 1) => {
  const count = points.length
  const center: Point = [
    points.reduce((sum, [x]) => sum + x, 0) / count,
    points.reduce((sum, [, y]) => sum + y, 0) / count
  ]
  const along = (index: number, amount: number) => lerp(points[index % count], points[(index + 1) % count], amount)
  const print = ([x, y]: Point) => `${x.toFixed(digits)} ${y.toFixed(digits)}`
  const curves = points.map((_, index) => {
    const sag = lerp(along(index, 0.5), center, index % 2 ? 0.1 : -0.03)
    const corner = points[(index + 1) % count]
    return `Q${print(sag)} ${print(along(index, 0.74))}Q${print(corner)} ${print(along(index + 1, 0.3))}`
  })
  return `M${print(along(0, 0.3))}${curves.join('')}Z`
}

export const waterCells = ({ random, width, size, tightness, digits }: CellOptions) => {
  const columns = Math.ceil(width / size) + 4
  const rows = Math.ceil(240 / size) + 4
  const spots = range(columns * rows).map((index): Point => [
    ((index % columns) - 1.5 + (random() - 0.5) * 0.85) * size,
    (Math.floor(index / columns) - 1.5 + (random() - 0.5) * 0.85) * size
  ])
  const reach = size * 2

  return spots
    .map((spot) => {
      const [x, y] = spot
      const square: Point[] = [
        [x - reach, y - reach],
        [x + reach, y - reach],
        [x + reach, y + reach],
        [x - reach, y + reach]
      ]
      const shape = spots
        .filter((other) => other !== spot && Math.hypot(other[0] - x, other[1] - y) <= size * 3.2)
        .reduce((outline, other) => clipToNearest(outline, spot, other), square)
      const scale = tightness - random() ** 2 * 0.11
      const points = shape.map((point) => ripple(lerp(spot, point, scale)))
      const hidden =
        points.length < 3 || x < -size || x > width + size || points.every(([, height]) => height < 0 || height > 240)
      return hidden ? '' : softOutline(points, digits)
    })
    .join('')
}
