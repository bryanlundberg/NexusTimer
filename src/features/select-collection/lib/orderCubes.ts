import { Cube } from '@/entities/cube/model/types'

export const RECENT_CUBES = 3

export function lastUsedAt(cube: Cube): number {
  let last = 0
  for (const solves of [cube.solves?.session, cube.solves?.all]) {
    for (const solve of solves ?? []) {
      if (!solve.isDeleted) last = Math.max(last, solve.endTime || solve.startTime)
    }
  }
  return last
}

export function orderCubes(cubes: Cube[], lastUsed: Map<string, number>): { recent: Cube[]; others: Cube[] } {
  const usedAt = (cube: Cube) => lastUsed.get(cube.id) ?? 0
  const recent = cubes
    .filter((cube) => usedAt(cube) > 0)
    .sort((a, b) => usedAt(b) - usedAt(a))
    .slice(0, RECENT_CUBES)
  const others = cubes
    .filter((cube) => !recent.includes(cube))
    .sort((a, b) => {
      if (a.favorite !== b.favorite) return a.favorite ? -1 : 1
      return a.category.localeCompare(b.category) || a.name.localeCompare(b.name)
    })
  return { recent, others }
}
