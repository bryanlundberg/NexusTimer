import { useTranslations } from 'next-intl'
import type { BadgeFamily } from '@/entities/achievement/model/useUserBadges'
import { AchievementMedal } from '@/entities/achievement/ui/AchievementMedal'
import { cn } from '@/shared/lib/utils'

const SINGLE_ROW = 7

interface AchievementLadderProps {
  family: BadgeFamily
  selected: number
  onSelect: (level: number) => void
}

export function AchievementLadder({ family, selected, onSelect }: AchievementLadderProps) {
  const t = useTranslations('Index.PeoplePage.badges')
  const { id, type, tiers, maxLevel } = family
  const columns = maxLevel <= SINGLE_ROW ? maxLevel : Math.ceil(maxLevel / 2)

  return (
    <div
      role="group"
      aria-label={t('ladder')}
      className="grid justify-center gap-1"
      style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 4.25rem))` }}
    >
      {tiers.map((tier) => (
        <button
          key={tier.id}
          type="button"
          aria-pressed={tier.level === selected}
          aria-label={`${tier.title}, ${t('level-of', { level: tier.level, total: maxLevel })}`}
          onClick={() => onSelect(tier.level)}
          className={cn(
            'flex cursor-pointer flex-col items-center gap-0.5 py-2 outline-none transition-[transform,background-color] duration-150 hover:bg-foreground/6 focus-visible:ring-2 focus-visible:ring-ring active:scale-95',
            tier.level === selected && 'bg-foreground/12 hover:bg-foreground/12'
          )}
        >
          <AchievementMedal
            id={id}
            type={type}
            level={tier.unlocked ? tier.level : 0}
            maxLevel={maxLevel}
            className="w-full max-w-12"
          />
          <span
            className={cn(
              'font-display text-[15px] leading-tight font-semibold tabular-nums',
              !tier.unlocked && 'text-muted-foreground'
            )}
          >
            {tier.level}
          </span>
        </button>
      ))}
    </div>
  )
}
