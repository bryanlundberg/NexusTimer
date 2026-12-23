'use client'

import { useState } from 'react'
import { useFormatter, useNow, useTranslations } from 'next-intl'
import formatTime from '@/shared/lib/formatTime'
import { cn } from '@/shared/lib/utils'
import { MonthMean } from '@/widgets/page-aside/lib/asideStats'
import StatsPanel from '@/widgets/statistics-view/ui/StatsPanel'

interface ProgressPanelProps {
  months: MonthMean[]
  lastRecordAt: number | null
}

export default function ProgressPanel({ months, lastRecordAt }: ProgressPanelProps) {
  const t = useTranslations('Index.PageAside')
  const format = useFormatter()
  const now = useNow({ updateInterval: 60_000 })
  const [selected, setSelected] = useState(months.length - 1)

  const current = months[months.length - 1]
  const previous = months[months.length - 2]
  const delta = current?.mean != null && previous?.mean != null ? current.mean - previous.mean : null
  const means = months.flatMap((month) => (month.mean === null ? [] : [month.mean]))
  const slowest = Math.max(...means, 0)
  const fastest = Math.min(...means)
  const focus = months[selected]
  const time = (mean: number | null | undefined) => (mean == null ? '--' : formatTime(mean))
  const monthName = (start: number, style: 'short' | 'long') => format.dateTime(new Date(start), { month: style })

  return (
    <StatsPanel title={t('progress')}>
      <div className="grid grid-cols-2 gap-3">
        <div className="flex min-w-0 flex-col gap-0.5">
          <span className="truncate text-[13px] text-muted-foreground">{t('this-month')}</span>
          <span className="flex flex-wrap items-baseline gap-x-2">
            <span className="font-display text-3xl leading-tight font-semibold tabular-nums">
              {time(current?.mean)}
            </span>
            {delta !== null && delta !== 0 && (
              <span className={cn('text-sm font-medium tabular-nums', delta < 0 ? 'text-faster' : 'text-slower')}>
                {delta < 0 ? '▼' : '▲'} {formatTime(Math.abs(delta))}
              </span>
            )}
          </span>
        </div>
        <div className="flex min-w-0 flex-col gap-0.5">
          <span className="truncate text-[13px] text-muted-foreground">{t('last-month')}</span>
          <span className="font-display text-3xl leading-tight font-semibold text-muted-foreground tabular-nums">
            {time(previous?.mean)}
          </span>
        </div>
      </div>

      <div
        className="mt-5 flex h-40 gap-1.5 @4xl:h-auto @4xl:min-h-40 @4xl:flex-1"
        role="group"
        aria-label={t('monthly')}
      >
        {months.map((month, index) => {
          const isFastest = month.mean !== null && month.mean === fastest && means.length > 1
          const share = month.mean === null || slowest === 0 ? 0 : month.mean / slowest
          return (
            <button
              key={month.start}
              type="button"
              aria-pressed={selected === index}
              aria-label={`${monthName(month.start, 'long')}: ${time(month.mean)}`}
              onClick={() => setSelected(index)}
              onMouseEnter={() => setSelected(index)}
              className="flex min-w-0 flex-1 cursor-pointer flex-col items-stretch gap-1.5 outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
            >
              <span className="relative min-h-0 w-full flex-1">
                <span className="absolute inset-x-0 top-6 bottom-0 flex flex-col justify-end">
                  <span
                    className={cn(
                      'relative block min-h-1 w-full transition-colors',
                      isFastest
                        ? 'bg-record'
                        : month.mean === null
                          ? 'bg-foreground/10'
                          : selected === index
                            ? 'bg-foreground/60'
                            : 'bg-foreground/25'
                    )}
                    style={{ height: `${share * 100}%` }}
                  >
                    {month.mean !== null && (
                      <span
                        className={cn(
                          'absolute inset-x-0 bottom-full mb-1 truncate text-center text-xs font-medium tabular-nums',
                          isFastest ? 'text-record' : 'text-foreground'
                        )}
                      >
                        {formatTime(month.mean)}
                      </span>
                    )}
                  </span>
                </span>
              </span>
              <span
                className={cn(
                  'truncate text-center text-xs capitalize',
                  selected === index ? 'font-semibold text-foreground' : 'text-muted-foreground'
                )}
              >
                {monthName(month.start, 'short')}
              </span>
            </button>
          )
        })}
      </div>

      <p className="mt-4 flex flex-wrap justify-between gap-x-3 gap-y-1 text-[13px] text-muted-foreground tabular-nums">
        {focus && (
          <span>
            <span className="text-foreground capitalize">{monthName(focus.start, 'long')}</span> ·{' '}
            {t('solves-count', { count: focus.count })}
          </span>
        )}
        <span>
          {t('last-record')}:{' '}
          <span className="text-foreground">{lastRecordAt ? format.relativeTime(lastRecordAt, now) : t('never')}</span>
        </span>
      </p>
    </StatsPanel>
  )
}
