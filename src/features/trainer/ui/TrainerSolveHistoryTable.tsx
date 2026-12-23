'use client'

import { useMemo } from 'react'
import { useTranslations } from 'next-intl'
import { Button } from '@/components/ui/button'
import type { CaseViz } from '@nexustimer/algorithms'
import AlgorithmRender from '@/shared/ui/puzzle/AlgorithmRender'
import TrainerSolveTimeCell from './TrainerSolveTimeCell'
import TrainerDeleteSolveButton from './TrainerDeleteSolveButton'
import type { TrainerSolveListItem } from '@/features/trainer/model/types'
import type { AlgorithmCollection } from '@/features/algorithms-list/model/types'
import { cn } from '@/shared/lib/utils'
import { buildVizConfig, formatRelative } from '@/features/trainer/lib/trainerUtils'

interface TrainerSolveHistoryTableProps {
  solves: TrainerSolveListItem[]
  isLoading?: boolean
  isLoadingMore?: boolean
  reachedEnd?: boolean
  onLoadMore?: () => void
  onDelete: (id: string) => void
  deletingIds?: Set<string>
  showCase?: boolean
  caseById?: Map<string, AlgorithmCollection>
  puzzle?: string
  vizDefaults?: CaseViz
  emptyLabel?: string
  targetMs?: number
}

export default function TrainerSolveHistoryTable({
  solves,
  isLoading,
  isLoadingMore,
  reachedEnd,
  onLoadMore,
  onDelete,
  deletingIds,
  showCase = false,
  caseById,
  puzzle,
  vizDefaults,
  emptyLabel,
  targetMs
}: TrainerSolveHistoryTableProps) {
  const t = useTranslations('Index.TrainerHistoryPage.table')
  const vizConfigByCaseId = useMemo(() => {
    if (!showCase || !caseById || !puzzle || !vizDefaults) return new Map()
    const map = new Map()
    caseById.forEach((algCase, id) => {
      map.set(id, buildVizConfig(puzzle, algCase?.algs?.[0]?.moves ?? '', vizDefaults))
    })
    return map
  }, [showCase, caseById, puzzle, vizDefaults])

  if (solves.length === 0) {
    return (
      <p className="py-4 text-base text-muted-foreground">{isLoading ? t('loading') : (emptyLabel ?? t('empty'))}</p>
    )
  }

  return (
    <div className="flex flex-col gap-3">
      <ul className="flex flex-col divide-y divide-border/60">
        {solves.map((solve) => {
          const algCase = showCase ? caseById?.get(solve.caseId) : undefined
          const vizConfig = showCase ? vizConfigByCaseId.get(solve.caseId) : undefined
          const isDeleting = deletingIds?.has(solve._id) ?? false
          return (
            <li
              key={solve._id}
              aria-disabled={isDeleting}
              className={cn('flex min-h-14 items-center gap-3 py-1.5', isDeleting && 'pointer-events-none opacity-40')}
            >
              {showCase && (
                <span className="flex size-10 shrink-0 items-center justify-center">
                  {vizConfig ? <AlgorithmRender config={vizConfig} width={40} height={40} /> : null}
                </span>
              )}
              <TrainerSolveTimeCell timeMs={solve.timeMs} targetMs={targetMs} />
              {showCase && <span className="min-w-0 flex-1 truncate text-sm">{algCase?.name ?? solve.caseId}</span>}
              <span className="ml-auto shrink-0 text-[13px] text-muted-foreground tabular-nums">
                {formatRelative(solve.createdAt)}
              </span>
              <TrainerDeleteSolveButton label={t('delete')} pending={isDeleting} onClick={() => onDelete(solve._id)} />
            </li>
          )
        })}
      </ul>

      {!reachedEnd && (
        <Button variant="outline" className="w-full pointer-coarse:h-11" onClick={onLoadMore} disabled={isLoadingMore}>
          {isLoadingMore ? t('loading') : t('loadMore')}
        </Button>
      )}
    </div>
  )
}
