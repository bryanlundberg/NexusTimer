import { describe, expect, it } from 'vitest'
import type { Solve } from '@/entities/solve/model/types'
import { cardDelta } from '@/features/deep-statistics/lib/cardDelta'
import type { CardComparison, StatisticCardDef } from '@/features/deep-statistics/model/statisticCards'
import { findRecords } from '@/widgets/page-aside/lib/asideStats'
import { trimmedSolveIds } from '@/widgets/statistics-view/lib/trimmedSolveIds'

const solve = (id: string, time: number, dnf = false) =>
  ({ id, time, dnf, startTime: Number(id), endTime: Number(id) }) as Solve

const card = (comparison: CardComparison, global: number | null, session: number | null) =>
  ({ comparison, raw: (scope: string) => (scope === 'global' ? global : session) }) as StatisticCardDef

describe('trimmedSolveIds', () => {
  it('drops the best and the worst solve of an ao5', () => {
    const solves = [solve('1', 10), solve('2', 8), solve('3', 12), solve('4', 9), solve('5', 11)]
    expect(trimmedSolveIds(solves, 5)).toEqual(new Set(['2', '3']))
  })

  it('counts a DNF as the worst solve', () => {
    const solves = [solve('1', 10), solve('2', 8), solve('3', 5, true), solve('4', 9), solve('5', 11)]
    expect(trimmedSolveIds(solves, 5)).toEqual(new Set(['2', '3']))
  })
})

describe('cardDelta', () => {
  it('treats a lower session time as an improvement', () => {
    expect(cardDelta(card('lower-better', 12000, 11000), 'global', 'session')).toMatchObject({
      improved: true,
      text: expect.stringMatching(/^▼/)
    })
  })

  it('treats a lower success rate as a setback', () => {
    expect(cardDelta(card('higher-better', 95, 90), 'global', 'session')).toEqual({ improved: false, text: '▼ 5.0%' })
  })

  it('stays quiet without a difference to show', () => {
    expect(cardDelta(card('lower-better', 12000, 12000), 'global', 'session')).toBeNull()
    expect(cardDelta(card('lower-better', 12000, null), 'global', 'session')).toBeNull()
    expect(cardDelta(card('none', 3, 2), 'global', 'session')).toBeNull()
  })
})

describe('findRecords', () => {
  it('uses the requested average sizes', () => {
    const solves = Array.from({ length: 6 }, (_, index) => solve(String(index + 1), 10000 + index * 100))
    expect(findRecords(solves, [1, 3, 5, 12]).map((record) => record.size)).toEqual([1, 3, 5])
  })
})
