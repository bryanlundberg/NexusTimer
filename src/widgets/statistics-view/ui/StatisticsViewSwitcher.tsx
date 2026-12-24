import { useTranslations } from 'next-intl'
import { useQueryState } from 'nuqs'
import CategoryIcon from '@/components/ui/category-icon'
import PuzzleIcon from '@/components/ui/puzzle-icon'
import { SmartStatIcon } from '@/components/ui/stats-icons'
import StatisticsMessage from '@/features/deep-statistics/ui/StatisticsMessage'
import MainCubeSelector from '@/features/select-cube/ui/MainCubeSelector'
import SmartCubeView from '@/features/smart-cube-stats/ui/SmartCubeView'
import { STATES } from '@/shared/const/states'
import { useTimerStore } from '@/shared/model/timer/useTimerStore'
import { DeepStatistics } from '@/shared/types/statistics'
import Segmented from '@/shared/ui/segmented/Segmented'
import { StatisticsTabs } from '@/widgets/statistics-view/model/enums'
import StatsDashboard from '@/widgets/statistics-view/ui/StatsDashboard'

interface StatisticsViewSwitcherProps {
  statistics: DeepStatistics
  loadingProps: Record<string, boolean>
}

const SMART_CATEGORIES = ['3x3', '3x3 OH']

export default function StatisticsViewSwitcher({ statistics, loadingProps }: StatisticsViewSwitcherProps) {
  const t = useTranslations('Index')
  const selectedCube = useTimerStore((state) => state.selectedCube)
  const [tabStats, setTabStats] = useQueryState(STATES.STATISTICS_PAGE.TAB_MODE.KEY, {
    defaultValue: STATES.STATISTICS_PAGE.TAB_MODE.DEFAULT_VALUE
  })

  const isSmartCategory = SMART_CATEGORIES.includes(selectedCube?.category ?? '')
  const isCube = tabStats === StatisticsTabs.CUBE
  const isSmart = tabStats === StatisticsTabs.SMART
  const activeSolves = isCube ? statistics.data.cubeAll : statistics.data.global
  const hasNoSolves = !loadingProps.data && activeSolves.length === 0

  const cubeSolves = selectedCube
    ? [...(selectedCube.solves?.all ?? []), ...(selectedCube.solves?.session ?? [])]
    : undefined

  return (
    <div className="@container flex w-full grow flex-col gap-3">
      <div className="flex flex-col gap-3 @2xl:flex-row @2xl:items-center">
        <MainCubeSelector />
        <Segmented<string>
          aria-label={t('StatsPage.title')}
          value={isSmart ? StatisticsTabs.SMART : isCube ? StatisticsTabs.CUBE : StatisticsTabs.CATEGORY}
          onChange={setTabStats}
          options={[
            {
              value: StatisticsTabs.CATEGORY,
              icon: <CategoryIcon className="size-4" />,
              label: t('StatsPage.category-tab')
            },
            { value: StatisticsTabs.CUBE, icon: <PuzzleIcon className="size-4" />, label: t('StatsPage.cube-tab') },
            { value: StatisticsTabs.SMART, icon: <SmartStatIcon className="size-4" />, label: t('StatsPage.smart-tab') }
          ]}
          layoutId="stats-tab-indicator"
          className="w-full @2xl:w-fit [&>button]:min-w-0 [&>button]:flex-auto [&>button]:justify-center pointer-coarse:[&>button]:min-h-11 @max-2xl:[&>button]:gap-1.5 @max-2xl:[&>button]:px-2"
        />
      </div>

      {!selectedCube && (
        <StatisticsMessage
          title={t('StatsPage.empty-statistics')}
          description={t('StatsPage.empty-statistics-select-cube')}
        />
      )}

      {selectedCube && isSmart && isSmartCategory && <SmartCubeView solves={cubeSolves} />}
      {selectedCube && isSmart && !isSmartCategory && (
        <StatisticsMessage title={t('StatsPage.smart-tab')} description={t('StatsPage.smart-only-3x3')} />
      )}

      {selectedCube && !isSmart && hasNoSolves && (
        <StatisticsMessage title={t('StatsPage.empty-solves')} description={t('StatsPage.empty-solves-description')} />
      )}

      {selectedCube && !isSmart && !hasNoSolves && (
        <StatsDashboard
          statistics={statistics}
          loadingProps={loadingProps}
          scope={isCube ? 'cube' : 'category'}
          chartSolves={activeSolves}
        />
      )}
    </div>
  )
}
