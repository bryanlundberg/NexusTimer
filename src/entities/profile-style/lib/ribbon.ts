import { lerp, polygon, type Point } from './geometry'

export type RibbonSides = readonly [Point, Point]

export interface Ribbon {
  outline: string
  spine: readonly Point[]
  sides: readonly RibbonSides[]
}

const DENSE_SPINE = 60

export const ribbon = (spine: readonly Point[], halfWidth: (progress: number) => number): Ribbon => {
  const last = spine.length - 1
  const sides = spine.map(([x, y], index): RibbonSides => {
    const before = spine[Math.max(0, index - 1)]
    const after = spine[Math.min(last, index + 1)]
    const [dx, dy] = [after[0] - before[0], after[1] - before[1]]
    const length = Math.hypot(dx, dy) || 1
    const half = halfWidth(index / last)
    const [normalX, normalY] = [(-dy / length) * half, (dx / length) * half]
    return [
      [x + normalX, y + normalY],
      [x - normalX, y - normalY]
    ]
  })
  const rim = sides.filter((_, index) => sides.length < DENSE_SPINE || index % 2 === 0 || index === last)
  const outline = polygon([...rim.map(([left]) => left), ...rim.map(([, right]) => right).reverse()])
  return { outline, spine, sides }
}

export const ribbonPoint = ({ spine, sides }: Ribbon, index: number, side: 0 | 1, amount: number) =>
  lerp(spine[index], sides[index][side], amount)

export const ribbonLane = (shape: Ribbon, side: 0 | 1, amount: number, from: number, to: number): Point[] =>
  shape.spine.slice(from, to).map((_, index) => ribbonPoint(shape, from + index, side, amount))
