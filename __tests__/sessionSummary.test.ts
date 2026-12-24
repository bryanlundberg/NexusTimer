import { describe, expect, it } from 'vitest'
import { summarizeSession } from '@/features/move-solves-historial/lib/sessionSummary'
import { makeCube } from './fixtures/cube'
import { makeSolve, makeSolves } from './fixtures/solve'

describe('summarizeSession', () => {
  it('covers the session of every cube in the category', () => {
    const cubes = [
      makeCube({ id: 'a', name: 'A', sessionSolves: makeSolves([9000]) }),
      makeCube({ id: 'b', name: 'B', sessionSolves: makeSolves([8000, 10000]) }),
      makeCube({ id: 'c', category: '2x2', sessionSolves: makeSolves([1000]) })
    ]
    const summary = summarizeSession(cubes, '3x3')

    expect(summary).toMatchObject({ count: 3, mean: 9000, single: { session: 8000 } })
    expect(summary.cubes.map(({ id, count }) => [id, count])).toEqual([
      ['b', 2],
      ['a', 1]
    ])
  })

  it('flags a record only when it beats the history', () => {
    const allSolves = makeSolves([9000, 9000, 9000, 9000, 9000])
    const faster = makeCube({ allSolves, sessionSolves: makeSolves([8000, 8000, 8000, 8000, 8000]) })
    const tied = makeCube({ allSolves, sessionSolves: makeSolves([9000]) })

    expect(summarizeSession([faster], '3x3').single).toEqual({ size: 1, session: 8000, history: 9000, isRecord: true })
    expect(summarizeSession([faster], '3x3').averages[0]).toMatchObject({ size: 5, session: 8000, isRecord: true })
    expect(summarizeSession([tied], '3x3').single.isRecord).toBe(false)
  })

  it('does not call a first session a record', () => {
    const summary = summarizeSession([makeCube({ sessionSolves: makeSolves([8000]) })], '3x3')
    expect(summary.single).toMatchObject({ session: 8000, history: null, isRecord: false })
  })

  it('leaves out DNFs and deleted solves', () => {
    const sessionSolves = [
      makeSolve({ time: 9000 }),
      makeSolve({ time: 100, dnf: true }),
      makeSolve({ time: 200, isDeleted: true })
    ]
    const summary = summarizeSession([makeCube({ sessionSolves })], '3x3')
    expect(summary).toMatchObject({ count: 2, mean: 9000, single: { session: 9000 } })
  })

  it('adds the long averages once the session reaches 50 solves', () => {
    const sizes = (count: number) =>
      summarizeSession([makeCube({ sessionSolves: makeSolves(Array(count).fill(9000)) })], '3x3').averages.map(
        ({ size }) => size
      )
    expect(sizes(49)).toEqual([5, 12])
    expect(sizes(50)).toEqual([5, 12, 50, 100])
  })

  it('is empty without a selected cube', () => {
    expect(summarizeSession([makeCube()], undefined)).toMatchObject({ count: 0, mean: null, cubes: [] })
  })
})
