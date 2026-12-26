import { smoothPath } from './contour'
import { polar, polygon, range, type Point } from './geometry'

const FUR = [
  [0.5, 1.3],
  [0.64, 0.72],
  [0.5, 0.42],
  [0.66, 0.1],
  [0.48, -0.2],
  [0.62, -0.5],
  [0.5, -0.8],
  [0.58, -1.3]
] as const

export const foxTail = (degrees: number, sweep: number, wide: number) => {
  const spine = (along: number) =>
    polar(
      37 + 37.5 * along ** 0.92,
      degrees + sweep * (1 - along) ** 1.25 - (sweep / 40) * 9 * Math.sin(along * Math.PI * 2) * along
    )
  const at = (along: number, across: number): Point => {
    const [before, after] = [spine(Math.max(0, along - 0.02)), spine(Math.min(1, along + 0.02))]
    const [dx, dy] = [after[0] - before[0], after[1] - before[1]]
    const length = Math.hypot(dx, dy)
    const offset = across * wide * Math.sin(Math.PI * Math.min(1, 0.14 + 0.86 * along ** 1.15)) ** 0.8
    const [x, y] = spine(along)
    return [x - (dy / length) * offset, y + (dx / length) * offset]
  }
  const edge = (from: number, to: number, across: number) =>
    range(9).map((index) => at(from + ((to - from) * index) / 8, across))

  return {
    degrees,
    outline: smoothPath([...edge(0, 0.97, 1), spine(1), ...edge(0.97, 0, -1)]),
    tip: polygon([
      ...FUR.map(([along, across]) => at(along, across)),
      at(0.8, -1.6),
      polar(84, degrees - 14),
      polar(84, degrees + 14),
      at(0.8, 1.6)
    ]),
    shade: smoothPath([...edge(0, 0.9, 1.1), ...edge(0.9, 0, 0.42)]),
    shine: smoothPath(edge(0.42, 0.9, -0.6), false)
  }
}
