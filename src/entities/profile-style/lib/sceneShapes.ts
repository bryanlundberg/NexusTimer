import { range, type Point } from './geometry'

export const TURN = 6.283

export const tenths = (value: number) => Math.round(value * 10) / 10

export const openPath = (points: readonly Point[]) =>
  `M${points.map(([x, y]) => `${tenths(x)} ${tenths(y)}`).join('L')}`

export const closedPath = (points: readonly Point[]) => `${openPath(points)}Z`

export const smoothPoints = (points: readonly Point[], steps = 8): Point[] =>
  points.slice(1).flatMap((end, index) => {
    const start = points[index]
    const before = points[index - 1] ?? start
    const after = points[index + 2] ?? end
    const isLast = index === points.length - 2
    const along = (t: number, axis: 0 | 1) =>
      0.5 *
      (2 * start[axis] +
        (end[axis] - before[axis]) * t +
        (2 * before[axis] - 5 * start[axis] + 4 * end[axis] - after[axis]) * t * t +
        (3 * start[axis] - before[axis] - 3 * end[axis] + after[axis]) * t ** 3)
    return range(steps + (isLast ? 1 : 0)).map((step): Point => [along(step / steps, 0), along(step / steps, 1)])
  })
