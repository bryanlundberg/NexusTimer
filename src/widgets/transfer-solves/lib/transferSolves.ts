import type { Cube } from '@/entities/cube/model/types'
import type { Solve } from '@/entities/solve/model/types'
import { cubeCollection } from '@/shared/const/cube-collection'

const puzzleOf = (category: string) => cubeCollection.find((item) => item.name === category)?.displayId ?? category

export const canTransfer = (source: Cube, destination: Cube) =>
  source.id !== destination.id && puzzleOf(source.category) === puzzleOf(destination.category)

export function transferSolves(source: Cube, destination: Cube, solveIds: readonly string[], now: number) {
  const ids = new Set(solveIds)
  const remove = (solve: Solve) => (ids.has(solve.id) ? { ...solve, isDeleted: true, updatedAt: now } : solve)

  const moved = source.solves.session
    .filter((solve) => ids.has(solve.id))
    .map((solve) => ({ ...solve, cubeId: destination.id, isDeleted: false, updatedAt: now + 1 }))

  return {
    source: {
      ...source,
      updatedAt: now,
      solves: { ...source.solves, session: source.solves.session.map(remove), all: source.solves.all.map(remove) }
    },
    destination: {
      ...destination,
      updatedAt: now,
      solves: {
        ...destination.solves,
        session: [...destination.solves.session.filter((solve) => !ids.has(solve.id)), ...moved]
      }
    }
  }
}
