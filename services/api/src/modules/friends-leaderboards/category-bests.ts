import type { CubeCategory } from '@nexustimer/contracts'
import type { CategoryBests } from './friends-leaderboards.repository'

type RawRecord = { time?: number; endTime?: number } | null | undefined

export type RawCategory = { category: CubeCategory; count?: number; best?: RawRecord; bestAo5?: RawRecord }

const toRecord = (raw: RawRecord) =>
  raw && typeof raw.time === 'number' ? { time: raw.time, endTime: raw.endTime ?? 0 } : null

export const toCategoryBests = (categories: RawCategory[] | undefined): CategoryBests[] =>
  (categories ?? []).map((entry) => ({
    category: entry.category,
    count: entry.count ?? 0,
    single: toRecord(entry.best),
    ao5: toRecord(entry.bestAo5)
  }))
