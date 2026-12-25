export interface EmblemTier {
  level: number
  label: string
  months: number
}

export const EMBLEM_TIERS: readonly EmblemTier[] = [
  { level: 1, label: 'Cross', months: 0 },
  { level: 2, label: 'F2L', months: 3 },
  { level: 3, label: 'OLL', months: 6 },
  { level: 4, label: 'PLL', months: 12 },
  { level: 5, label: 'Solved', months: 24 },
  { level: 6, label: 'World class', months: 36 }
]

export const emblemTierFor = (months: number): EmblemTier =>
  EMBLEM_TIERS.findLast((tier) => months >= tier.months) ?? EMBLEM_TIERS[0]
