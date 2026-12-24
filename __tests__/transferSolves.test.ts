import { describe, expect, it } from 'vitest'
import type { Cube } from '@/entities/cube/model/types'
import type { Solve } from '@/entities/solve/model/types'
import { groupSolvesByDay } from '@/widgets/transfer-solves/lib/groupSolvesByDay'
import { canTransfer, transferSolves } from '@/widgets/transfer-solves/lib/transferSolves'

const solve = (id: string, cubeId: string, endTime = 0) =>
  ({ id, cubeId, endTime, startTime: endTime, time: 1000, isDeleted: false, updatedAt: 1 }) as Solve

const cube = (id: string, category: string, session: Solve[] = [], all: Solve[] = []) =>
  ({ id, name: id, category, solves: { session, all } }) as unknown as Cube

describe('canTransfer', () => {
  it('allows cubes of the same puzzle only', () => {
    const source = cube('a', '3x3')
    expect(canTransfer(source, cube('b', '3x3'))).toBe(true)
    expect(canTransfer(source, cube('b', '3x3 OH'))).toBe(true)
    expect(canTransfer(source, cube('b', '2x2'))).toBe(false)
    expect(canTransfer(source, source)).toBe(false)
  })
})

describe('transferSolves', () => {
  it('moves the chosen solves and leaves the rest alone', () => {
    const source = cube('a', '3x3', [solve('1', 'a'), solve('2', 'a')], [solve('3', 'a')])
    const destination = cube('b', '3x3', [solve('4', 'b')])
    const next = transferSolves(source, destination, ['1'], 50)

    expect(next.source.solves.session.map((s) => [s.id, s.isDeleted])).toEqual([
      ['1', true],
      ['2', false]
    ])
    expect(next.source.solves.all[0].isDeleted).toBe(false)
    expect(next.destination.solves.session.map((s) => [s.id, s.cubeId, s.isDeleted])).toEqual([
      ['4', 'b', false],
      ['1', 'b', false]
    ])
  })

  it('does not duplicate a solve that goes back to its first cube', () => {
    const removed = { ...solve('1', 'b'), isDeleted: true }
    const next = transferSolves(cube('a', '3x3', [solve('1', 'a')]), cube('b', '3x3', [removed]), ['1'], 50)
    expect(next.destination.solves.session).toHaveLength(1)
    expect(next.destination.solves.session[0].isDeleted).toBe(false)
  })
})

describe('groupSolvesByDay', () => {
  it('adds one heading per day with its solves', () => {
    const today = new Date(2026, 11, 23, 12).getTime()
    const yesterday = new Date(2026, 11, 22, 12).getTime()
    const rows = groupSolvesByDay([solve('1', 'a', today), solve('2', 'a', today - 1000), solve('3', 'a', yesterday)])

    expect(rows.map((row) => (row.type === 'day' ? row.ids.join() : row.solve.id))).toEqual(['1,2', '1', '2', '3', '3'])
  })
})
