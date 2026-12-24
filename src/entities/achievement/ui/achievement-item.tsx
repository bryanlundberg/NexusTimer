import { useTranslations } from 'next-intl'
import { Tooltip, TooltipTrigger } from '@/components/ui/tooltip'
import type { BadgeFamily } from '../model/resolve-badges'
import { AchievementMedal } from './AchievementMedal'
import { AchievementTooltip } from './achievement-tooltip'

interface AchievementItemProps {
  family: BadgeFamily
  className?: string
}

export function AchievementItem({ family, className }: AchievementItemProps) {
  const t = useTranslations('Index.PeoplePage.badges')
  const { title, level, maxLevel } = family

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span className="block">
          <AchievementMedal
            {...family}
            progress={family.progress?.ratio}
            label={maxLevel > 1 ? `${title}, ${t('level-of', { level, total: maxLevel })}` : title}
            className={className}
          />
        </span>
      </TooltipTrigger>
      <AchievementTooltip family={family} />
    </Tooltip>
  )
}
