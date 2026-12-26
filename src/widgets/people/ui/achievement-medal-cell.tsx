import { useTranslations } from 'next-intl'
import type { BadgeFamily } from '@/entities/achievement/model/useUserBadges'
import { AchievementItem } from '@/entities/achievement/ui/achievement-item'

interface AchievementMedalCellProps {
  family: BadgeFamily
  onSelect: (family: BadgeFamily) => void
}

export function AchievementMedalCell({ family, onSelect }: AchievementMedalCellProps) {
  const t = useTranslations('Index.PeoplePage.badges')

  return (
    <button
      type="button"
      data-medal-scope=""
      onClick={() => onSelect(family)}
      className="flex min-w-0 cursor-pointer flex-col items-center gap-1 px-1 py-3 text-center outline-none transition-[transform,background-color] duration-150 hover:bg-foreground/6 focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.96]"
    >
      <AchievementItem family={family} className="w-20 @2xl/tab:w-22" />
      <span className="mt-1 line-clamp-2 max-w-full text-[13px] leading-tight font-semibold text-balance">
        {family.title}
      </span>
      {family.maxLevel > 1 && (
        <span className="text-[13px] leading-tight tabular-nums text-muted-foreground">
          {t('level-of', { level: family.level, total: family.maxLevel })}
        </span>
      )}
    </button>
  )
}
