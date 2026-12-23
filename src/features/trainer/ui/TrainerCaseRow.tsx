'use client'

import { useMemo } from 'react'
import { useTranslations } from 'next-intl'
import type { CaseViz } from '@nexustimer/algorithms'
import AlgorithmRender from '@/shared/ui/puzzle/AlgorithmRender'
import { buildVizConfig, formatMs } from '@/features/trainer/lib/trainerUtils'
import type { RankedCase } from '@/features/trainer/lib/methodOverview'
import { cn } from '@/shared/lib/utils'

interface TrainerCaseRowProps {
  ranked: RankedCase
  puzzle: string
  vizDefaults: CaseViz
  targetMs: number
  slowestMs?: number
  onSelect: (caseId: string) => void
}

export default function TrainerCaseRow({
  ranked,
  puzzle,
  vizDefaults,
  targetMs,
  slowestMs,
  onSelect
}: TrainerCaseRowProps) {
  const t = useTranslations('Index.TrainerHistoryPage.overview')
  const vizConfig = useMemo(
    () => buildVizConfig(puzzle, ranked.algCase.algs?.[0]?.moves ?? '', vizDefaults),
    [puzzle, ranked.algCase, vizDefaults]
  )
  const onTarget = ranked.avgMs <= targetMs

  return (
    <button
      type="button"
      onClick={() => onSelect(ranked.algCase.id)}
      className="-mx-2 flex cursor-pointer items-center gap-3 px-2 py-2 text-left outline-none transition-colors hover:bg-foreground/5 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring active:bg-foreground/10"
    >
      <span className="flex size-12 shrink-0 items-center justify-center">
        <AlgorithmRender config={vizConfig} width={48} height={48} />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="truncate font-semibold">{ranked.algCase.name}</span>
        {slowestMs ? (
          <span className="mt-1 h-1.5 w-full bg-foreground/10" aria-hidden>
            <span
              className={cn('block h-full', onTarget ? 'bg-cube-green' : 'bg-cube-orange')}
              style={{ width: `${Math.max((ranked.avgMs / slowestMs) * 100, 4)}%` }}
            />
          </span>
        ) : (
          <span className="text-[13px] text-muted-foreground tabular-nums">
            {ranked.attempts} {t('attempts')}
          </span>
        )}
      </span>
      <span
        className={cn(
          'shrink-0 font-display text-xl font-semibold tabular-nums',
          onTarget ? 'text-cube-green' : 'text-cube-orange'
        )}
      >
        {formatMs(ranked.avgMs)}
      </span>
    </button>
  )
}
