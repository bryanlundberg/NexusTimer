'use client'

import { useMemo } from 'react'
import { useNow } from 'next-intl'
import { resolveAverages } from '@/shared/lib/statistics/averageSizes'
import { useSettingsStore } from '@/shared/model/settings/useSettingsStore'
import { useTimerStore } from '@/shared/model/timer/useTimerStore'
import { categorySolves, findRecords, liveSolves, monthlySeries } from '@/widgets/page-aside/lib/asideStats'

export function useStatsInsights(scope: 'cube' | 'category') {
  const now = useNow({ updateInterval: 3_600_000 })
  const selectedCube = useTimerStore((state) => state.selectedCube)
  const cubes = useTimerStore((state) => state.cubes)
  const customAverages = useSettingsStore((state) => state.settings.features.customAverages)

  const solves = useMemo(() => {
    if (!selectedCube) return []
    return scope === 'category' ? categorySolves(cubes ?? [], selectedCube.category) : liveSolves(selectedCube)
  }, [cubes, selectedCube, scope])
  const records = useMemo(() => findRecords(solves, [1, ...resolveAverages(customAverages)]), [solves, customAverages])
  const months = useMemo(() => monthlySeries(solves, now.getTime()), [solves, now])

  return { solves, records, months }
}
