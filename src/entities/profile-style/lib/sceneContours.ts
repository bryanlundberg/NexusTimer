import type { Point } from './geometry'

export type Field = (x: number, y: number) => number

interface ContourOptions {
  width: number
  step: number
  levels: readonly number[]
  skip?: number
}

const OUTSIDE = -1000

const joinPair = (x: number, y: number) => `${x}${y < 0 ? '' : ' '}${y}`

const smoothLoop = (whole: readonly Point[], skip: number) => {
  const loop = whole.length > skip * 5 ? whole.filter((_, index) => index % skip === 0) : whole
  const middles = loop.map(([x, y], index): Point => {
    const [nextX, nextY] = loop[(index + 1) % loop.length]
    return [Math.round((x + nextX) / 2), Math.round((y + nextY) / 2)]
  })
  let [fromX, fromY] = middles[middles.length - 1]
  const start = joinPair(fromX, fromY)
  const curves = loop.map(([x, y], index) => {
    const [endX, endY] = middles[index]
    const control = joinPair(Math.round(x) - fromX, Math.round(y) - fromY)
    const end = joinPair(endX - fromX, endY - fromY)
    const separator = endX - fromX < 0 ? '' : ' '
    fromX = endX
    fromY = endY
    return `${control}${separator}${end}`
  })
  return `M${start}q${curves.join(' ')}z`
}

export function traceContours(field: Field, { width, step, levels, skip = 1 }: ContourOptions) {
  const columns = Math.ceil(width / step) + 3
  const rows = Math.ceil(240 / step) + 3
  const position = (column: number, row: number): Point => [(column - 1) * step, (row - 1) * step]
  const grid = Float64Array.from({ length: columns * rows }, (_, cell) => {
    const column = cell % columns
    const row = Math.floor(cell / columns)
    const isBorder = !column || !row || column === columns - 1 || row === rows - 1
    return isBorder ? OUTSIDE : field(...position(column, row))
  })

  return levels.map((level) => {
    const next = new Map<number, number>()
    const crossings = new Map<number, Point>()

    const cross = (column: number, row: number, down: 0 | 1) => {
      const cell = row * columns + column
      const key = cell * 2 + down
      const from = grid[cell]
      const to = grid[cell + (down ? columns : 1)]
      const amount = from < -99 || to < -99 ? 0.5 : (level - from) / (to - from)
      const [x, y] = position(column, row)
      crossings.set(key, down ? [x, y + amount * step] : [x + amount * step, y])
      return key
    }

    for (let row = 0; row < rows - 1; row++)
      for (let column = 0; column < columns - 1; column++) {
        const cell = row * columns + column
        const inside = [cell, cell + 1, cell + columns + 1, cell + columns].map((corner) => grid[corner] >= level)
        if (inside.every((value) => value === inside[0])) continue
        const edges = [
          () => cross(column, row, 0),
          () => cross(column + 1, row, 1),
          () => cross(column, row + 1, 0),
          () => cross(column, row, 1)
        ]
        for (let edge = 0; edge < 4; edge++) {
          if (!inside[edge] || inside[(edge + 1) % 4]) continue
          let back = (edge + 3) % 4
          while (inside[back]) back = (back + 3) % 4
          next.set(edges[edge](), edges[back]())
        }
      }

    let path = ''
    for (const start of next.keys()) {
      const loop: Point[] = []
      let key: number | undefined = start
      while (key !== undefined) {
        const point = crossings.get(key)
        const following = next.get(key)
        if (!point || following === undefined) break
        loop.push(point)
        next.delete(key)
        key = following
      }
      if (loop.length > 3) path += smoothLoop(loop, skip)
    }
    return path
  })
}
