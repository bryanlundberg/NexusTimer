import { useTranslations } from 'next-intl'
import formatTime from '@/shared/lib/formatTime'
import { cn } from '@/shared/lib/utils'
import { StatisticScope } from '@/shared/types/statistics'
import { StatisticCardDef } from '@/features/deep-statistics/model/statisticCards'

interface StatisticCardProps {
  card: StatisticCardDef
  mainScope: StatisticScope
  sessionScope: StatisticScope
  isLoading: boolean
}

export default function StatisticCard({ card, mainScope, sessionScope, isLoading }: StatisticCardProps) {
  const t = useTranslations('Index')
  const Icon = card.icon
  const main = card.raw(mainScope)
  const session = card.raw(sessionScope)
  const mainLabel = isLoading ? '--' : card.format(mainScope)
  const sessionLabel = isLoading ? '--' : card.format(sessionScope)
  const isEmpty = mainLabel === '--'
  const needs = isLoading ? null : (card.needs?.(mainScope) ?? null)

  const delta =
    !isLoading && main !== null && session !== null && session !== main
      ? card.comparison === 'lower-better'
        ? { improved: session < main, text: formatTime(Math.abs(session - main)) }
        : card.comparison === 'higher-better'
          ? { improved: session > main, text: `${Math.abs(session - main).toFixed(1)}%` }
          : null
      : null

  return (
    <div className={cn('group relative flex min-w-0 flex-col gap-1.5 bg-foreground/[0.05] px-3.5 py-3')}>
      <span className="flex min-w-0 items-center gap-1.5">
        <Icon
          aria-hidden
          className={cn('size-3.5 shrink-0', card.highlight ? 'text-record' : 'text-muted-foreground')}
        />
        <span className="truncate text-xs font-medium text-muted-foreground">{card.label}</span>
      </span>

      <span
        className={cn(
          'truncate font-mono text-xl font-semibold leading-none md:text-2xl tabular-nums',
          isEmpty ? 'text-muted-foreground/60' : card.highlight ? 'text-record' : 'text-foreground'
        )}
      >
        {mainLabel}
      </span>

      {needs !== null ? (
        <span className="truncate text-xs text-muted-foreground">{t('PageAside.needs-solves', { count: needs })}</span>
      ) : (
        <span className="flex min-w-0 items-baseline gap-1.5 text-xs">
          <span className="shrink-0 text-muted-foreground">{t('SolvesRail.session')}</span>
          <span
            className={cn(
              'truncate font-mono tabular-nums',
              sessionLabel === '--' ? 'text-muted-foreground/60' : 'text-foreground/85'
            )}
          >
            {sessionLabel}
          </span>
          {delta && (
            <span
              className={cn(
                'ml-auto shrink-0 font-mono text-[11px] tabular-nums',
                delta.improved ? 'text-faster' : 'text-slower'
              )}
            >
              {(card.comparison === 'lower-better') === delta.improved ? '▼' : '▲'} {delta.text}
            </span>
          )}
        </span>
      )}
    </div>
  )
}
