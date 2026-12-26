import { ACHIEVEMENT_KINDS, type AchievementKind, achievementKind } from './achievement-kind'
import { MEDAL_MATERIALS, type MedalMaterial, medalMaterial } from './medal-material'
import type { BadgeFamily } from './resolve-badges'

export const MEDAL_TALLY = ['special', ...MEDAL_MATERIALS] as const
export type MedalTallyKey = (typeof MEDAL_TALLY)[number]

const completion = (family: BadgeFamily) => family.level / family.maxLevel

export function tallyMedals(families: BadgeFamily[]): Record<MedalTallyKey, number> {
  const tally: Record<'special' | MedalMaterial, number> = { special: 0, uv: 0, gold: 0, silver: 0, bronze: 0 }

  for (const family of families) {
    const material = medalMaterial(family.level, family.maxLevel)
    if (material) tally[achievementKind(family) === 'special' ? 'special' : material] += 1
  }

  return tally
}

export interface MedalShelf {
  kind: AchievementKind
  families: BadgeFamily[]
  total: number
}

export function medalShelves(visible: BadgeFamily[], all: BadgeFamily[]): MedalShelf[] {
  return ACHIEVEMENT_KINDS.map((kind) => ({
    kind,
    families: visible.filter((family) => achievementKind(family) === kind),
    total: all.filter((family) => achievementKind(family) === kind).length
  })).filter((shelf) => shelf.families.length > 0)
}

export const byCompletion = (a: BadgeFamily, b: BadgeFamily) => completion(b) - completion(a) || b.level - a.level

export const byProgress = (a: BadgeFamily, b: BadgeFamily) => (b.progress?.ratio ?? 0) - (a.progress?.ratio ?? 0)
