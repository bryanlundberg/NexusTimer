import { useTranslations } from 'next-intl'
import { TooltipContent } from '@/components/ui/tooltip'
import { formatProgress } from '../lib/format-progress'
import type { BadgeFamily } from '../model/resolve-badges'
import { AchievementMedal } from './AchievementMedal'

export function AchievementTooltip({ family }: { family: BadgeFamily }) {
  const t = useTranslations('Index.PeoplePage.badges')
  const { title, description, level, maxLevel, progress } = family

  return (
    <TooltipContent sideOffset={6} className="menu-panel max-w-72 bg-popover p-3 text-popover-foreground">
      <div className="flex items-center gap-3">
        <AchievementMedal {...family} progress={progress?.ratio} className="w-14" />
        <div className="flex min-w-0 flex-col gap-1">
          <p className="text-[15px] leading-tight font-semibold">{title}</p>
          <p className="text-[13px] leading-snug text-muted-foreground">{description}</p>
          {maxLevel > 1 && (
            <p className="flex flex-wrap gap-x-3 text-[13px] leading-snug tabular-nums">
              {t('level-of', { level, total: maxLevel })}
              {progress && <span className="text-muted-foreground">{formatProgress(progress.label)}</span>}
            </p>
          )}
        </div>
      </div>
    </TooltipContent>
  )
}
