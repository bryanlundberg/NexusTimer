import { Cube } from '@/entities/cube/model/types'
import { mergeSolvesNewestFirst } from '@/entities/solve/lib/sortSolves'
import { Solve } from '@/entities/solve/model/types'
import { calcBestAos } from '@/shared/lib/statistics/calcBestAo'
import getMean from '@/shared/lib/statistics/getMean'

export type SessionMark = {
  size: number
  session: number | null
  history: number | null
  isRecord: boolean
}

export type SessionSummary = {
  count: number
  mean: number | null
  historyMean: number | null
  single: SessionMark
  averages: SessionMark[]
  cubes: { id: string; name: string; count: number }[]
}

const SHORT_AVERAGES = [5, 12]
const LONG_AVERAGES = [50, 100]

const isLive = (solve: Solve) => !solve.isDeleted
const positive = (value: number) => (Number.isFinite(value) && value > 0 ? value : null)

function bestSingle(solves: Solve[]) {
  return positive(solves.reduce((best, solve) => (solve.dnf ? best : Math.min(best, solve.time)), Infinity))
}

function mark(size: number, session: number | null, history: number | null): SessionMark {
  return { size, session, history, isRecord: session !== null && history !== null && session < history }
}

export function summarizeSession(cubes: Cube[], category: string | undefined): SessionSummary {
  const sameCategory = cubes.filter((cube) => !cube.isDeleted && cube.category === category)
  const session = mergeSolvesNewestFirst(sameCategory.map((cube) => cube.solves.session.filter(isLive)))
  const history = mergeSolvesNewestFirst(sameCategory.map((cube) => cube.solves.all.filter(isLive)))
  const sizes = session.length >= LONG_AVERAGES[0] ? [...SHORT_AVERAGES, ...LONG_AVERAGES] : SHORT_AVERAGES
  const sessionAverages = calcBestAos(session, sizes)
  const historyAverages = calcBestAos(history, sizes)

  return {
    count: session.length,
    mean: positive(getMean(session)),
    historyMean: positive(getMean(history)),
    single: mark(1, bestSingle(session), bestSingle(history)),
    averages: sizes.map((size, index) =>
      mark(size, positive(sessionAverages[index]), positive(historyAverages[index]))
    ),
    cubes: sameCategory
      .map((cube) => ({ id: cube.id, name: cube.name, count: cube.solves.session.filter(isLive).length }))
      .filter((cube) => cube.count > 0)
      .sort((a, b) => b.count - a.count)
  }
}
