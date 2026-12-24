'use client'

import { useTranslations } from 'next-intl'
import { buttonVariants } from '@/components/ui/button'
import { ArrowRightGlyph, SpinnerGlyph } from '@/components/ui/glyph-icons'
import { Solve } from '@/entities/solve/model/types'
import LineGraphStatistics from '@/features/line-chart-statistics/ui/LineGraphStatistics'
import { Link } from '@/shared/config/i18n/navigation'
import { cn } from '@/shared/lib/utils'
import { DeepStatistics } from '@/shared/types/statistics'
import DistributionChart from '@/widgets/page-aside/ui/DistributionChart'
import { useStatsInsights } from '@/widgets/statistics-view/model/useStatsInsights'
import AveragesPanel from '@/widgets/statistics-view/ui/AveragesPanel'
import ProgressPanel from '@/widgets/statistics-view/ui/ProgressPanel'
import StatsOverview from '@/widgets/statistics-view/ui/StatsOverview'
import StatsPanel from '@/widgets/statistics-view/ui/StatsPanel'

interface StatsDashboardProps {
  statistics: DeepStatistics
  loadingProps: Record<string, boolean>
  scope: 'cube' | 'category'
  chartSolves: Solve[]
}

export default function StatsDashboard({ statistics, loadingProps, scope, chartSolves }: StatsDashboardProps) {
  const t = useTranslations('Index.PageAside')
  const { solves, records, months } = useStatsInsights(scope)
  const activeGroup = scope === 'cube' ? 'cube' : 'personal'
  const lastRecordAt = records.length > 0 ? Math.max(...records.map((record) => record.at)) : null

  return (
    <div className="flex flex-col gap-3">
      <StatsOverview
        statistics={statistics}
        loadingProps={loadingProps}
        activeGroup={activeGroup}
        single={records.find((record) => record.size === 1)}
      />
      <div className="grid gap-3 @4xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <section className="surface surface-panel relative min-h-50 min-w-0 p-3 @2xl:p-5">
          {loadingProps.data ? (
            <div className="absolute inset-0 flex items-center justify-center">
              <SpinnerGlyph className="size-8 animate-spin text-primary" />
            </div>
          ) : (
            <LineGraphStatistics solves={chartSolves} />
          )}
        </section>
        <ProgressPanel months={months} lastRecordAt={lastRecordAt} />
        <AveragesPanel
          statistics={statistics}
          loadingProps={loadingProps}
          activeGroup={activeGroup}
          records={records}
        />
        <StatsPanel title={t('distribution')}>
          <div className="flex min-h-0 flex-1 flex-col">
            <DistributionChart solves={solves} className="h-32 @4xl:h-auto @4xl:min-h-32 @4xl:flex-1" />
          </div>
          <Link
            href="/solves"
            className={cn(
              buttonVariants({ variant: 'secondary' }),
              'mt-4 w-full shrink-0 justify-between pointer-coarse:h-11'
            )}
          >
            {t('view-solves')}
            <ArrowRightGlyph className="size-4" />
          </Link>
        </StatsPanel>
      </div>
    </div>
  )
}
