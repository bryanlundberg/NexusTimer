'use client'

import { useTranslations } from 'next-intl'
import { Button } from '@/components/ui/button'
import { DumbbellGlyph } from '@/components/ui/glyph-icons'
import type { ALGORITHM_SET } from '@/shared/const/algorithms-sets'
import type { MethodOverviewSummary } from '@/features/trainer/lib/methodOverview'
import { useTrainerLearned } from '@/features/trainer/model/useTrainerLearned'
import { usePracticeCases } from '@/features/trainer/model/usePracticeCases'
import { formatMs } from '@/features/trainer/lib/trainerUtils'
import TrainerRankedCases from '@/features/trainer/ui/TrainerRankedCases'
import TrainerStatCard from '@/features/trainer/ui/TrainerStatCard'

interface TrainerMethodOverviewProps {
  set: ALGORITHM_SET
  overview: MethodOverviewSummary
  targetMs: number
  onSelectCase: (caseId: string) => void
}

export default function TrainerMethodOverview({ set, overview, targetMs, onSelectCase }: TrainerMethodOverviewProps) {
  const t = useTranslations('Index.TrainerHistoryPage.overview')
  const tTrainer = useTranslations('Index.TrainerPage')
  const { learnedIds } = useTrainerLearned(set.slug)
  const practice = usePracticeCases()

  const { totalSolves, avgMs, bestSingleMs, practicedCount, ranked, best, worst } = overview
  const total = set.algorithms.length
  const focus = worst.length > 0 ? worst : ranked.filter((r) => r.avgMs > targetMs).toReversed()
  const strongest = best.filter((r) => !focus.includes(r))
  const lists = { puzzle: set.puzzle, vizDefaults: set.viz, targetMs, onSelectCase }

  if (totalSolves === 0) {
    return (
      <div className="flex flex-col items-start gap-4 py-4">
        <p className="text-base">{t('empty')}</p>
        <Button size="lg" onClick={() => practice()}>
          <DumbbellGlyph className="size-5" />
          {tTrainer('cta.practiceNow')}
        </Button>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:gap-12">
        <div className="flex flex-col gap-2">
          <span className="text-sm text-muted-foreground">{t('average')}</span>
          <span className="font-display text-6xl leading-none tabular-nums sm:text-7xl">
            {avgMs !== null ? formatMs(avgMs) : '--'}
          </span>
        </div>
        <div className="grid flex-1 grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-4">
          <TrainerStatCard label={t('bestSingle')} value={bestSingleMs !== null ? formatMs(bestSingleMs) : '--'} />
          <TrainerStatCard label={t('executions')} value={String(totalSolves)} />
          <TrainerStatCard label={tTrainer('learned')} value={`${learnedIds.length}/${total}`} />
          <TrainerStatCard label={t('coverage')} value={`${practicedCount}/${total}`} />
        </div>
      </div>

      {(focus.length > 0 || strongest.length > 0) && (
        <div className="grid gap-x-10 gap-y-6 sm:grid-cols-2">
          {focus.length > 0 && (
            <TrainerRankedCases
              {...lists}
              title={t('focusCases')}
              cases={focus}
              action={
                <Button onClick={() => practice(focus.map((r) => r.algCase.id))} className="pointer-coarse:h-11">
                  <DumbbellGlyph className="size-4" />
                  {tTrainer('cta.practiceNow')}
                </Button>
              }
            />
          )}
          {strongest.length > 0 && <TrainerRankedCases {...lists} title={t('bestCase')} cases={strongest} />}
        </div>
      )}
    </div>
  )
}
