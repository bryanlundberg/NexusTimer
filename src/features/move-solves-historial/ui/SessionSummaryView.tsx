import { useTranslations } from 'next-intl'
import { SessionSummary } from '@/features/move-solves-historial/lib/sessionSummary'
import SessionStat from '@/features/move-solves-historial/ui/SessionStat'
import formatTime from '@/shared/lib/formatTime'
import { cn } from '@/shared/lib/utils'
import { Nexi } from '@/shared/ui/nexi'

const time = (value: number | null) => (value === null ? '--' : formatTime(value))

export default function SessionSummaryView({ summary }: { summary: SessionSummary }) {
  const t = useTranslations('Index')
  const { single, averages, cubes, count, mean, historyMean } = summary

  return (
    <div className="flex flex-col gap-2">
      <div
        className={cn(
          'flex items-center justify-between gap-3 px-4 py-3.5',
          single.isRecord ? 'bg-record/10' : 'bg-foreground/5'
        )}
      >
        <div className="flex min-w-0 flex-col gap-1">
          <span className={cn('text-sm font-medium', single.isRecord ? 'text-record' : 'text-muted-foreground')}>
            {single.isRecord ? t('Settings-menu.newPersonalBest') : t('StatsPage.best-time')}
          </span>
          <span
            className={cn(
              'truncate font-display text-5xl leading-none font-bold tabular-nums',
              single.session === null ? 'text-muted-foreground/60' : single.isRecord ? 'text-record' : 'text-foreground'
            )}
          >
            {time(single.session)}
          </span>
          {single.history !== null && (
            <span className="text-[13px] text-muted-foreground tabular-nums">
              {t('SolvesPage.historial')}{' '}
              <span className="font-medium text-foreground">{formatTime(single.history)}</span>
            </span>
          )}
        </div>
        {single.isRecord && <Nexi state="pb" size={72} className="shrink-0" />}
      </div>

      <div className="grid grid-cols-2 gap-2">
        <SessionStat label={t('PageAside.solves')} value={String(count)} />
        <SessionStat label={t('PageAside.mean')} value={time(mean)} history={historyMean} />
        {averages.map((average) => (
          <SessionStat
            key={average.size}
            label={`Ao${average.size}`}
            value={time(average.session)}
            history={average.history}
            isRecord={average.isRecord}
          />
        ))}
      </div>

      {cubes.length > 1 && (
        <ul className="flex flex-col divide-y divide-border/60">
          {cubes.map((cube) => (
            <li key={cube.id} className="flex items-center justify-between gap-3 py-2 text-sm">
              <span className="truncate font-medium">{cube.name}</span>
              <span className="shrink-0 text-muted-foreground tabular-nums">
                {t('PageAside.solves-count', { count: cube.count })}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
