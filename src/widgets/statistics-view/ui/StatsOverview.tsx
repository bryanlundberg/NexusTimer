'use client'

import { useFormatter, useNow, useTranslations } from 'next-intl'
import { ChevronRightGlyph } from '@/components/ui/glyph-icons'
import { ColumnGroup, GROUP_SCOPES, useStatisticCardGroups } from '@/features/deep-statistics/model/statisticCards'
import SolveDetails from '@/features/manage-solves/ui/SolveDetails'
import { useOverlayStore } from '@/shared/model/overlay-store/useOverlayStore'
import { cn } from '@/shared/lib/utils'
import { DeepStatistics } from '@/shared/types/statistics'
import { AsideRecord } from '@/widgets/page-aside/lib/asideStats'
import StatsMetric from '@/widgets/statistics-view/ui/StatsMetric'

interface StatsOverviewProps {
  statistics: DeepStatistics
  loadingProps: Record<string, boolean>
  activeGroup: ColumnGroup
  single: AsideRecord | undefined
}

const METRICS = ['average', 'worst', 'deviation', 'counter', 'time-spent', 'success-rate']

export default function StatsOverview({ statistics, loadingProps, activeGroup, single }: StatsOverviewProps) {
  const t = useTranslations('Index')
  const format = useFormatter()
  const now = useNow({ updateInterval: 60_000 })
  const open = useOverlayStore((state) => state.open)
  const cards = useStatisticCardGroups(statistics).flatMap((group) => group.cards)
  const { main, session } = GROUP_SCOPES[activeGroup]
  const best = cards.find((card) => card.key === 'best')!
  const bestValue = loadingProps[best.loadingKey] ? '--' : best.format(main)
  const bestSession = loadingProps[best.loadingKey] ? '--' : best.format(session)
  const solve = single?.solve

  const openBest = () => {
    if (solve) open({ id: 'solve-details', metadata: { ...solve }, component: <SolveDetails /> })
  }

  return (
    <div className="grid gap-3 @4xl:grid-cols-[18rem_minmax(0,1fr)]">
      <button
        type="button"
        onClick={openBest}
        disabled={!solve}
        data-record={bestValue !== '--'}
        className="surface group flex min-w-0 cursor-pointer flex-col justify-center gap-1.5 p-4 text-left outline-none transition-transform active:scale-[0.99] disabled:cursor-default @2xl:p-5"
      >
        <span className="flex w-full items-center justify-between gap-2 text-sm font-medium text-muted-foreground">
          {best.label}
          {solve && (
            <ChevronRightGlyph
              aria-hidden
              className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:text-foreground"
            />
          )}
        </span>
        <span
          className={cn(
            'max-w-full truncate font-display text-5xl leading-none font-bold tabular-nums @2xl:text-6xl',
            bestValue === '--' ? 'text-muted-foreground/60' : 'text-record'
          )}
        >
          {bestValue}
        </span>
        <span className="flex w-full flex-wrap justify-between gap-x-3 text-sm text-muted-foreground tabular-nums">
          <span>{single ? format.relativeTime(single.at, now) : ' '}</span>
          <span>
            {t('SolvesRail.session')} <span className="font-medium text-foreground">{bestSession}</span>
          </span>
        </span>
      </button>

      <div className="surface surface-panel grid grid-cols-2 content-center gap-x-3 gap-y-5 p-4 @2xl:grid-cols-3 @2xl:p-5">
        {METRICS.map((key) => {
          const card = cards.find((item) => item.key === key)!
          return (
            <StatsMetric
              key={key}
              card={card}
              mainScope={main}
              sessionScope={session}
              isLoading={loadingProps[card.loadingKey]}
            />
          )
        })}
      </div>
    </div>
  )
}
