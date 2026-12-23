import { beforeEach, describe, expect, it } from 'vitest'
import { ALGORITHM_SETS } from '@/shared/const/algorithms-sets'
import { resolvePickedIds, savePickedIds } from '@/features/trainer/lib/pickedCases'
import { useTrainerStore } from '@/features/trainer/model/useTrainerStore'

const idsOf = (slug: string) => ALGORITHM_SETS.find((s) => s.slug === slug)!.algorithms.map((a) => a.id)
const oll = idsOf('oll')

describe('picked cases', () => {
  it('defaults to every case and ignores ids that no longer exist', () => {
    expect(resolvePickedIds('oll', {}).size).toBe(oll.length)
    expect([...resolvePickedIds('oll', { oll: [oll[2], 'gone'] })]).toEqual([oll[2]])
    expect(resolvePickedIds('oll', { oll: ['gone'] }).size).toBe(oll.length)
  })

  it('stores nothing when the whole set is picked', () => {
    expect(savePickedIds('oll', new Set(oll), { oll: [oll[0]], pll: ['x'] })).toEqual({ pll: ['x'] })
  })
})

describe('trainer store', () => {
  beforeEach(() => useTrainerStore.getState().reset())

  it('keeps the picked cases of each set when switching', () => {
    const { setMethod, setPickedIds } = useTrainerStore.getState()
    setPickedIds(new Set(oll.slice(0, 3)))
    setMethod('pll')
    expect(useTrainerStore.getState().pickedIds.size).toBe(idsOf('pll').length)
    setMethod('oll')
    expect([...useTrainerStore.getState().pickedIds]).toEqual(oll.slice(0, 3))
  })
})
