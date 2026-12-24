import { describe, expect, it } from 'vitest'
import { lastUsedAt, orderCubes } from '@/features/select-collection/lib/orderCubes'
import type { Cube } from '@/entities/cube/model/types'
import { makeCube } from './fixtures/cube'
import { makeSolve } from './fixtures/solve'

const usedAt = (id: string, endTime: number, overrides: Partial<Cube> = {}) =>
  makeCube({ id, name: id, sessionSolves: endTime ? [makeSolve({ endTime })] : [], ...overrides })

const order = (cubes: Cube[]) => {
  const { recent, others } = orderCubes(cubes, new Map(cubes.map((cube) => [cube.id, lastUsedAt(cube)])))
  return { recent: recent.map((cube) => cube.id), others: others.map((cube) => cube.id) }
}

describe('lastUsedAt', () => {
  it('looks at the session and the history, ignoring deleted solves', () => {
    const cube = makeCube({
      sessionSolves: [makeSolve({ endTime: 900, isDeleted: true }), makeSolve({ endTime: 100 })],
      allSolves: [makeSolve({ endTime: 500 })]
    })
    expect(lastUsedAt(cube)).toBe(500)
  })

  it('is zero for a cube without solves', () => {
    expect(lastUsedAt(makeCube())).toBe(0)
  })
})

describe('orderCubes', () => {
  it('puts the last three used cubes first, newest at the top', () => {
    const cubes = [usedAt('a', 1), usedAt('b', 4), usedAt('c', 2), usedAt('d', 3)]
    expect(order(cubes)).toEqual({ recent: ['b', 'd', 'c'], others: ['a'] })
  })

  it('keeps favorites first among the rest', () => {
    const cubes = [
      usedAt('used', 5),
      usedAt('plain', 0, { category: '2x2' }),
      usedAt('star', 0, { category: '4x4', favorite: true })
    ]
    expect(order(cubes)).toEqual({ recent: ['used'], others: ['star', 'plain'] })
  })
})
