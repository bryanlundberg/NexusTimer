import { renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { useEnteringRow } from '@/features/timer-solves-rail/model/useEnteringRow'

type Props = { listKey: string; firstId: string | undefined; count: number }

const setup = (initial: Props) =>
  renderHook(({ listKey, firstId, count }: Props) => useEnteringRow(listKey, firstId, count), {
    initialProps: initial
  })

describe('useEnteringRow', () => {
  it('marks nothing on first render', () => {
    const { result } = setup({ listKey: 'a', firstId: 's1', count: 3 })
    expect(result.current).toBeNull()
  })

  it('marks a new solve added on top', () => {
    const { result, rerender } = setup({ listKey: 'a', firstId: 's1', count: 3 })
    rerender({ listKey: 'a', firstId: 's2', count: 4 })
    expect(result.current).toBe('s2')
  })

  it('ignores a list switch', () => {
    const { result, rerender } = setup({ listKey: 'a', firstId: 's1', count: 3 })
    rerender({ listKey: 'b', firstId: 's9', count: 10 })
    expect(result.current).toBeNull()
  })

  it('ignores the list filling up from empty', () => {
    const { result, rerender } = setup({ listKey: 'a', firstId: undefined, count: 0 })
    rerender({ listKey: 'a', firstId: 's1', count: 5 })
    expect(result.current).toBeNull()
  })

  it('clears the mark when a solve is deleted', () => {
    const { result, rerender } = setup({ listKey: 'a', firstId: 's1', count: 3 })
    rerender({ listKey: 'a', firstId: 's2', count: 4 })
    rerender({ listKey: 'a', firstId: 's1', count: 3 })
    expect(result.current).toBeNull()
  })
})
