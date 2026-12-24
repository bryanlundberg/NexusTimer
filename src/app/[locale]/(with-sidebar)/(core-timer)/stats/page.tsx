'use client'
import useDeepStatistics from '@/features/deep-statistics/model/useDeepStatistics'
import CoreHeader from '@/shared/ui/core-header/ui/CoreHeader'
import { PageBody } from '@/shared/ui/page-body/PageBody'
import { StretchScroller } from '@/shared/ui/stretch-scroller/StretchScroller'
import { useTranslations } from 'next-intl'
import StatisticsViewSwitcher from '@/widgets/statistics-view/ui/StatisticsViewSwitcher'

export default function StatsPage() {
  const { stats, loadingProps } = useDeepStatistics()
  const t = useTranslations('Index.StatsPage')
  return (
    <div className="flex-1 min-h-0 flex flex-col">
      <CoreHeader breadcrumbs={[{ label: t('title'), href: '/stats' }]} />
      <StretchScroller className="flex-1 min-w-0 min-h-0 overflow-auto scrollbar-hide">
        <PageBody variant="data" className="mx-auto flex min-h-full w-full max-w-7xl flex-col px-3 pb-6 lg:px-5">
          <StatisticsViewSwitcher statistics={stats} loadingProps={loadingProps} />
        </PageBody>
      </StretchScroller>
    </div>
  )
}
