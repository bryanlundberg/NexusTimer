import { ALGORITHM_SETS, type ALGORITHM_SET } from '@/shared/const/algorithms-sets'

export type MethodPuzzle = ALGORITHM_SET['puzzle']

export const PUZZLE_LABELS: Record<MethodPuzzle, string> = {
  '2x2x2': '2x2',
  '3x3x3': '3x3',
  '4x4x4': '4x4',
  '5x5x5': '5x5',
  pyraminx: 'Pyraminx',
  square1: 'Square-1',
  megaminx: 'Megaminx'
}

function buildPuzzleFacets() {
  const counts = {} as Record<MethodPuzzle, number>
  const order: MethodPuzzle[] = []

  for (const set of ALGORITHM_SETS) {
    if (counts[set.puzzle] === undefined) {
      counts[set.puzzle] = 0
      order.push(set.puzzle)
    }
    counts[set.puzzle] += 1
  }

  const first: MethodPuzzle = '3x3x3'
  return { order: [first, ...order.filter((puzzle) => puzzle !== first)], counts }
}

const facets = buildPuzzleFacets()

export const PUZZLE_ORDER: readonly MethodPuzzle[] = facets.order
export const PUZZLE_COUNTS: Readonly<Record<MethodPuzzle, number>> = facets.counts

export function togglePuzzle(puzzles: MethodPuzzle[], puzzle: MethodPuzzle): MethodPuzzle[] {
  return puzzles.includes(puzzle) ? puzzles.filter((item) => item !== puzzle) : [...puzzles, puzzle]
}

const words = (text: string): string[] =>
  text
    .toLowerCase()
    .split(/[\s-]+/)
    .filter(Boolean)

function matchesQuery(set: ALGORITHM_SET, query: string): boolean {
  const haystack = words(`${set.title} ${set.subtitle} ${PUZZLE_LABELS[set.puzzle]} ${set.slug}`).join(' ')
  return words(query).every((word) => haystack.includes(word))
}

export function filterMethods(sets: readonly ALGORITHM_SET[], puzzles: MethodPuzzle[], query = ''): ALGORITHM_SET[] {
  return sets.filter((set) => (puzzles.length === 0 || puzzles.includes(set.puzzle)) && matchesQuery(set, query))
}

export function groupByPuzzle(sets: readonly ALGORITHM_SET[]): { puzzle: MethodPuzzle; sets: ALGORITHM_SET[] }[] {
  return PUZZLE_ORDER.map((puzzle) => ({ puzzle, sets: sets.filter((set) => set.puzzle === puzzle) })).filter(
    (group) => group.sets.length > 0
  )
}

export function countAlgorithms(sets: readonly ALGORITHM_SET[]): number {
  return sets.reduce((sum, set) => sum + set.algorithms.length, 0)
}
