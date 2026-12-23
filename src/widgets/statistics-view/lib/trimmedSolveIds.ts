import { Solve } from '@/entities/solve/model/types'
import getAoTolerance from '@/shared/lib/statistics/getAoTolerance'

export function trimmedSolveIds(solves: Solve[], size: number): Set<string> {
  const trim = getAoTolerance(size)
  const time = (solve: Solve) => (solve.dnf ? Infinity : solve.time)
  const sorted = solves.toSorted((a, b) => (time(a) === time(b) ? 0 : time(a) - time(b)))
  return new Set([...sorted.slice(0, trim), ...sorted.slice(sorted.length - trim)].map((solve) => solve.id))
}
