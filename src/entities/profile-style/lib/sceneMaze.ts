import { range } from './geometry'
import { cachePlate } from './plateCache'
import { traceContours } from './sceneContours'
import { seededRandom } from './seeded-random'

const STEP = 5.6
const MARGIN = 4
const ROUNDS = 11

export const buildMaze = cachePlate((seed, width) => {
  const random = seededRandom(`coral-maze:${seed}`)
  const columns = Math.ceil(width / STEP) + MARGIN * 2 + 1
  const rows = Math.ceil(240 / STEP) + MARGIN * 2 + 1
  const size = columns * rows
  const near: number[] = []
  const far: number[] = []
  for (let row = -MARGIN; row <= MARGIN; row++)
    for (let column = -MARGIN; column <= MARGIN; column++) {
      const distance = Math.hypot(column, row)
      if (distance < 1.9) near.push(row * columns + column)
      else if (distance < 3.9) far.push(row * columns + column)
    }

  let cells = Float64Array.from({ length: size }, () => random() * 2 - 1)
  range(ROUNDS).forEach(() => {
    cells = cells.map((_, cell) => {
      let pull = 0
      let push = 0
      for (const offset of near) pull += cells[(cell + offset + size) % size]
      for (const offset of far) push += cells[(cell + offset + size) % size]
      return Math.tanh(2.4 * (pull / near.length - push / far.length) + 0.05)
    })
  })

  const field = (x: number, y: number) =>
    cells[(Math.round(y / STEP) + MARGIN) * columns + Math.round(x / STEP) + MARGIN]
  return traceContours(field, { width, step: STEP, levels: [0] })[0]
})
