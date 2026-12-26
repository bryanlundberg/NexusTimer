import { useLocale, useTranslations } from 'next-intl'
import { formatProgress } from '@/entities/achievement/lib/format-progress'
import { formatRarity } from '@/entities/achievement/lib/format-rarity'
import type { BadgeFamily } from '@/entities/achievement/model/useUserBadges'
import { AchievementMedal } from '@/entities/achievement/ui/AchievementMedal'

interface AchievementFamilyCardProps {
  family: BadgeFamily
  rarityPct?: number
  onSelect: (family: BadgeFamily) => void
}

export function AchievementFamilyCard({ family, rarityPct, onSelect }: AchievementFamilyCardProps) {
  const t = useTranslations('Index.PeoplePage.badges')
  const locale = useLocale()
  const { title, description, progress } = family

  return (
    <button
      type="button"
      onClick={() => onSelect(family)}
      className="surface flex cursor-pointer items-center gap-4 p-3.5 text-left outline-none transition-transform duration-150 active:scale-[0.98]"
    >
      <AchievementMedal {...family} progress={progress?.ratio} className="w-16" />

      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="truncate text-[15px] leading-tight font-semibold">{title}</span>
        <span className="line-clamp-2 text-[13px] leading-snug text-muted-foreground">{description}</span>
        <span className="flex flex-wrap gap-x-4 text-[13px] leading-snug tabular-nums text-muted-foreground">
          {!!progress?.ratio && <span className="text-foreground">{formatProgress(progress.label)}</span>}
          {rarityPct !== undefined && <span>{t('rarity', { pct: formatRarity(rarityPct, locale) })}</span>}
        </span>
      </span>
    </button>
  )
}
