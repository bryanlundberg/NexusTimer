import type { Point } from './geometry'

export const rounded = (value: number, digits = 2) => Number(value.toFixed(digits))

export const linePath = (points: readonly Point[], digits = 2) =>
  `M${points.map(([x, y]) => `${rounded(x, digits)} ${rounded(y, digits)}`).join('L')}`

export const smoothPath = (points: readonly Point[], closed = true) => {
  const count = points.length
  const pick = (index: number) =>
    closed ? points[(index + count) % count] : points[Math.max(0, Math.min(count - 1, index))]

  const curves = Array.from({ length: closed ? count : count - 1 }, (_, index) => {
    const [before, start, end, after] = [pick(index - 1), pick(index), pick(index + 1), pick(index + 2)]
    const leave = `${rounded(start[0] + (end[0] - before[0]) / 6)} ${rounded(start[1] + (end[1] - before[1]) / 6)}`
    const arrive = `${rounded(end[0] - (after[0] - start[0]) / 6)} ${rounded(end[1] - (after[1] - start[1]) / 6)}`
    return `C${leave} ${arrive} ${rounded(end[0])} ${rounded(end[1])}`
  })
  return `${linePath([points[0]])}${curves.join('')}${closed ? 'Z' : ''}`
}
