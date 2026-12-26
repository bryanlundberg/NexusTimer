export const MEDAL_MATERIALS = ['uv', 'gold', 'silver', 'bronze'] as const
export type MedalMaterial = (typeof MEDAL_MATERIALS)[number]

export function medalMaterial(level: number, maxLevel: number): MedalMaterial | null {
  if (level <= 0) return null
  if (maxLevel <= 1) return 'gold'
  if (level >= maxLevel) return 'uv'

  const climbed = level / maxLevel
  if (climbed < 0.34) return 'bronze'
  return climbed < 0.67 ? 'silver' : 'gold'
}
