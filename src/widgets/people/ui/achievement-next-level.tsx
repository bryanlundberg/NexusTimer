import { useTranslations } from 'next-intl'
import { formatProgress } from '@/entities/achievement/lib/format-progress'
import type { BadgeProgress } from '@/entities/achievement/model/useUserBadges'

interface AchievementNextLevelProps {
  level: number
  progress: BadgeProgress
}

export function AchievementNextLevel({ level, progress }: AchievementNextLevelProps) {
  const t = useTranslations('Index.PeoplePage.badges')

  return (
    <div className="mx-3 flex flex-col gap-2.5 border-t border-border/60 pt-4">
      <p className="flex flex-wrap justify-between gap-x-4 text-[15px]">
        <span className="text-muted-foreground">{t('next-level', { level })}</span>
        <span className="font-medium tabular-nums">{formatProgress(progress.label)}</span>
      </p>
      {progress.ratio !== undefined && (
        <div className="h-2 w-full overflow-hidden bg-foreground/15">
          <div className="h-full bg-foreground" style={{ width: `${Math.round(progress.ratio * 100)}%` }} />
        </div>
      )}
    </div>
  )
}
