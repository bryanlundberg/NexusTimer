import type { AchievementType } from './types'

export const ACHIEVEMENT_KINDS = ['special', 'speed', 'volume', 'dedication', 'explorer'] as const
export type AchievementKind = (typeof ACHIEVEMENT_KINDS)[number]

const KIND_BY_ID: Record<string, AchievementKind> = {
  'first-year': 'special',
  'oh-speed': 'speed',
  bld: 'volume',
  'solves-per-cube': 'volume',
  'career-solves': 'volume',
  marathon: 'volume',
  'daily-streak': 'dedication',
  'clean-streak': 'dedication',
  'time-spent': 'dedication',
  'new-year-solve': 'dedication',
  'cube-collection': 'explorer',
  categories: 'explorer',
  'smart-cube': 'explorer',
  'big-cubes': 'explorer',
  'virtual-solver': 'explorer',
  'oddball-puzzles': 'explorer',
  bookmarks: 'explorer',
  comments: 'explorer'
}

export function achievementKind({ id, type }: { id: string; type: AchievementType }): AchievementKind {
  if (type === 'granted') return 'special'
  return KIND_BY_ID[id] ?? (id.startsWith('speed-') ? 'speed' : 'volume')
}
