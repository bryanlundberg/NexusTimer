'use client'

import { useTranslations } from 'next-intl'
import { Button } from '@/components/ui/button'
import { DumbbellGlyph } from '@/components/ui/glyph-icons'
import AlgorithmRender from '@/shared/ui/puzzle/AlgorithmRender'
import type { CaseRender } from '@/shared/lib/puzzle/caseRender'
import type { TrainerMethodStatsDoc } from '@/entities/trainer-stats/model/types'
import type { AlgorithmCollection } from '@/features/algorithms-list/model/types'
import { usePracticeCases } from '@/features/trainer/model/usePracticeCases'
import { formatMs } from '@/features/trainer/lib/trainerUtils'
import TrainerStatCard from '@/features/trainer/ui/TrainerStatCard'

interface TrainerCurrentCaseInfoProps {
  algCase: AlgorithmCollection
  vizConfig: CaseRender
  stats?: TrainerMethodStatsDoc['cases'][string]
}

export default function TrainerCurrentCaseInfo({ algCase, vizConfig, stats }: TrainerCurrentCaseInfoProps) {
  const t = useTranslations('Index.TrainerHistoryPage.overview')
  const tTrainer = useTranslations('Index.TrainerPage')
  const practice = usePracticeCases()
  const solves = stats?.totalSolves ?? 0

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-4">
        <div className="size-24 shrink-0">
          <AlgorithmRender config={vizConfig} width="100%" height="100%" className="size-full" />
        </div>
        <div className="flex min-w-0 flex-col gap-3">
          <div>
            <h2 className="font-display text-2xl font-bold leading-tight">{algCase.name}</h2>
            <p className="text-[13px] text-muted-foreground">{algCase.group}</p>
          </div>
          <div className="flex gap-5">
            <TrainerStatCard
              label={tTrainer('stats.best')}
              value={stats?.bestSingleMs != null ? formatMs(stats.bestSingleMs) : '--'}
            />
            <TrainerStatCard
              label={t('average')}
              value={stats && solves > 0 ? formatMs(stats.totalTimeMs / solves) : '--'}
            />
            <TrainerStatCard label={t('executions')} value={String(solves)} />
          </div>
        </div>
      </div>
      <Button size="lg" onClick={() => practice([algCase.id])} className="sm:shrink-0">
        <DumbbellGlyph className="size-5" />
        {tTrainer('cta.practiceGroup', { group: algCase.name })}
      </Button>
    </div>
  )
}
