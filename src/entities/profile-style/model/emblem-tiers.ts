export interface EmblemTier {
  level: number
  months: number
}

export const EMBLEM_TIERS: readonly EmblemTier[] = [
  { level: 1, months: 0 },
  { level: 2, months: 3 },
  { level: 3, months: 6 },
  { level: 4, months: 12 },
  { level: 5, months: 24 },
  { level: 6, months: 36 }
]

export const emblemTierFor = (months: number): EmblemTier =>
  EMBLEM_TIERS.findLast((tier) => months >= tier.months) ?? EMBLEM_TIERS[0]
