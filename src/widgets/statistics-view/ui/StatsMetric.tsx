import { useTranslations } from 'next-intl'
import { cardDelta } from '@/features/deep-statistics/lib/cardDelta'
import { StatisticCardDef } from '@/features/deep-statistics/model/statisticCards'
import { cn } from '@/shared/lib/utils'
import { StatisticScope } from '@/shared/types/statistics'

interface StatsMetricProps {
  card: StatisticCardDef
  mainScope: StatisticScope
  sessionScope: StatisticScope
  isLoading: boolean
}

export default function StatsMetric({ card, mainScope, sessionScope, isLoading }: StatsMetricProps) {
  const t = useTranslations('Index.SolvesRail')
  const value = isLoading ? '--' : card.format(mainScope)
  const session = isLoading ? '--' : card.format(sessionScope)
  const delta = isLoading ? null : cardDelta(card, mainScope, sessionScope)

  return (
    <div className="flex min-w-0 flex-col gap-1">
      <span className="truncate text-[13px] text-muted-foreground">{card.label}</span>
      <span
        className={cn(
          'truncate font-display text-xl leading-tight font-semibold tabular-nums @2xl:text-2xl',
          value === '--' ? 'text-muted-foreground/60' : 'text-foreground'
        )}
      >
        {value}
      </span>
      <span className="flex min-w-0 flex-wrap items-baseline gap-x-2 text-xs text-muted-foreground tabular-nums">
        <span className="max-w-full truncate">
          {t('session')} <span className="font-medium text-foreground">{session}</span>
        </span>
        {delta && (
          <span className={cn('font-medium', delta.improved ? 'text-faster' : 'text-slower')}>{delta.text}</span>
        )}
      </span>
    </div>
  )
}
