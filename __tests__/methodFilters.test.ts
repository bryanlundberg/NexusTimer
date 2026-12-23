import { describe, expect, it } from 'vitest'
import { ALGORITHM_SETS } from '@/shared/const/algorithms-sets'
import { PUZZLE_ORDER, filterMethods, groupByPuzzle } from '@/features/algorithm-method/model/method-filters'

const slugs = (query: string, puzzles: Parameters<typeof filterMethods>[1] = []) =>
  filterMethods(ALGORITHM_SETS, puzzles, query).map((set) => set.slug)

describe('method filters', () => {
  it('puts 3x3 first and keeps every set', () => {
    expect(PUZZLE_ORDER[0]).toBe('3x3x3')
    const groups = groupByPuzzle(ALGORITHM_SETS)
    expect(groups.flatMap((group) => group.sets)).toHaveLength(ALGORITHM_SETS.length)
  })

  it('searches by title, full name and puzzle', () => {
    expect(slugs('pll')).toContain('pll')
    expect(slugs('winter')).toEqual(['wv'])
    expect(slugs('parity 4x4')).toHaveLength(1)
    expect(slugs('ZBLL-U')).toEqual(slugs('zbll u'))
    expect(slugs('nothing like this')).toEqual([])
  })

  it('combines the search with the chosen puzzles', () => {
    const megaminx = slugs('edge', ['megaminx'])
    expect(megaminx).toHaveLength(2)
    expect(slugs('  ')).toHaveLength(ALGORITHM_SETS.length)
  })
})
