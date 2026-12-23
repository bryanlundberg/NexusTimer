'use client'

import { useFormatter, useNow, useTranslations } from 'next-intl'
import { Button } from '@/components/ui/button'
import { SlidersGlyph } from '@/components/ui/glyph-icons'
import { ColumnGroup, GROUP_SCOPES, useStatisticCardGroups } from '@/features/deep-statistics/model/statisticCards'
import CustomAveragesModal from '@/features/deep-statistics/ui/CustomAveragesModal'
import { useOverlayStore } from '@/shared/model/overlay-store/useOverlayStore'
import { DeepStatistics } from '@/shared/types/statistics'
import { AsideRecord } from '@/widgets/page-aside/lib/asideStats'
import AverageRow from '@/widgets/statistics-view/ui/AverageRow'
import AverageWindowModal from '@/widgets/statistics-view/ui/AverageWindowModal'
import StatsPanel from '@/widgets/statistics-view/ui/StatsPanel'

interface AveragesPanelProps {
  statistics: DeepStatistics
  loadingProps: Record<string, boolean>
  activeGroup: ColumnGroup
  records: AsideRecord[]
}

export default function AveragesPanel({ statistics, loadingProps, activeGroup, records }: AveragesPanelProps) {
  const t = useTranslations('Index')
  const format = useFormatter()
  const now = useNow({ updateInterval: 60_000 })
  const open = useOverlayStore((state) => state.open)
  const cards = useStatisticCardGroups(statistics).find((group) => group.key === 'averages')?.cards ?? []
  const { main, session } = GROUP_SCOPES[activeGroup]

  return (
    <StatsPanel
      title={t('StatsPage.group-averages')}
      aside={
        <Button
          variant="ghost"
          size="icon"
          onClick={() => open({ id: 'custom-averages', component: <CustomAveragesModal target="stats" /> })}
          aria-label={t('StatsPage.averages-title')}
          title={t('StatsPage.averages-title')}
          className="shrink-0 text-muted-foreground pointer-coarse:size-11"
        >
          <SlidersGlyph aria-hidden className="size-5" />
        </Button>
      }
    >
      <ul className="grid gap-x-6 @2xl:grid-cols-2">
        {cards.map((card) => {
          const isLoading = loadingProps[card.loadingKey]
          const needs = isLoading ? null : (card.needs?.(main) ?? null)
          const record = records.find((item) => `ao${item.size}` === card.key)
          return (
            <li key={card.key} className="border-t border-border/60 first:border-t-0 @2xl:nth-2:border-t-0">
              <AverageRow
                label={card.label}
                value={isLoading ? '--' : card.format(main)}
                session={isLoading ? '--' : card.format(session)}
                hint={
                  needs !== null
                    ? t('PageAside.needs-solves', { count: needs })
                    : record
                      ? format.relativeTime(record.at, now)
                      : null
                }
                onOpen={
                  record?.window
                    ? () => open({ id: 'average-window', component: <AverageWindowModal record={record} /> })
                    : undefined
                }
              />
            </li>
          )
        })}
      </ul>
    </StatsPanel>
  )
}
