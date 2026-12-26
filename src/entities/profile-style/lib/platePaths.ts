import type { Point } from './geometry'

export const toTenth = (value: number) => value.toFixed(1)

const signedTenth = (tenths: number) => `${tenths < 0 ? '-' : ' '}${String(Math.abs(tenths) / 10).replace(/^0\./, '.')}`

export const compactLine = (points: readonly Point[]) => {
  const tenths = points.map(([x, y]) => [Math.round(x * 10), Math.round(y * 10)])
  const [start, ...rest] = tenths
  const steps = rest.map(([x, y], index) => signedTenth(x - tenths[index][0]) + signedTenth(y - tenths[index][1]))
  return `M${start[0] / 10} ${start[1] / 10}l${steps.join('')}`
}

export const simplifyLine = (points: readonly Point[], slack = 0.3): Point[] => {
  const start = points[0]
  const end = points[points.length - 1]
  const [dx, dy] = [end[0] - start[0], end[1] - start[1]]
  const length = Math.hypot(dx, dy) || 1
  let worst = slack
  let splitAt = 0
  points.forEach(([x, y], index) => {
    const offset = Math.abs(dx * (start[1] - y) - (start[0] - x) * dy) / length
    if (offset > worst) {
      worst = offset
      splitAt = index
    }
  })
  if (!splitAt) return [start, end]
  return [
    ...simplifyLine(points.slice(0, splitAt + 1), slack).slice(0, -1),
    ...simplifyLine(points.slice(splitAt), slack)
  ]
}
