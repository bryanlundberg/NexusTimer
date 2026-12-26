import { useTranslations } from 'next-intl'
import { MEDAL_TALLY, tallyMedals } from '@/entities/achievement/model/medal-cabinet'
import type { UserBadgesResult } from '@/entities/achievement/model/useUserBadges'
import { MedalToken } from '@/entities/achievement/ui/MedalToken'
import { cn } from '@/shared/lib/utils'

export function AchievementsSummary({ badges }: { badges: UserBadgesResult }) {
  const t = useTranslations('Index.PeoplePage.badges')
  const { earnedTiers, totalTiers, unlockedFamilies } = badges
  const percent = totalTiers > 0 ? Math.round((earnedTiers / totalTiers) * 100) : 0
  const tally = tallyMedals(unlockedFamilies)

  return (
    <div className="flex flex-col gap-5 @2xl/tab:flex-row @2xl/tab:items-center @2xl/tab:justify-between @2xl/tab:gap-10">
      <div className="flex min-w-0 flex-1 flex-col gap-2.5 @2xl/tab:max-w-80">
        <span className="text-[15px] font-medium tabular-nums">
          {t('levels', { unlocked: earnedTiers, total: totalTiers })}
        </span>
        <div
          role="progressbar"
          aria-valuenow={percent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={t('title')}
          className="h-2 w-full overflow-hidden bg-muted"
        >
          <div className="h-full bg-primary transition-[width] duration-500" style={{ width: `${percent}%` }} />
        </div>
      </div>

      <ul className="grid grid-cols-5 gap-2 @2xl/tab:gap-5">
        {MEDAL_TALLY.map((variant) => (
          <li
            key={variant}
            className={cn('flex flex-col items-center text-center', tally[variant] === 0 && 'text-muted-foreground')}
          >
            <MedalToken variant={variant} className={cn('size-10', tally[variant] === 0 && 'opacity-35')} />
            <span className="mt-1 font-display text-xl leading-tight font-semibold tabular-nums">{tally[variant]}</span>
            <span className="text-[13px] leading-tight text-muted-foreground">{t(`materials.${variant}`)}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
