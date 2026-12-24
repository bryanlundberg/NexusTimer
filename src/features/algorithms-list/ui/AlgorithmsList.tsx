'use client'

import { useMemo, useRef, useState } from 'react'
import { useRouter } from '@/shared/config/i18n/navigation'
import { groupBy } from 'es-toolkit'
import type { CaseViz } from '@nexustimer/algorithms'
import type { PuzzleId } from '@/shared/types/puzzleViz'
import AlgorithmCard from '@/features/algorithms-list/ui/algorithm-card'
import { AlgorithmCollection } from '@/features/algorithms-list/model/types'
import GroupFilter from '@/features/algorithms-list/ui/group-filter'
import TrainerCTA from '@/features/algorithms-list/ui/trainer-cta'
import { useSession } from '@/shared/model/useSession'
import { useTranslations } from 'next-intl'
import { useTrainerLearned } from '@/features/trainer/model/useTrainerLearned'
import { setTrainerLearned } from '@/features/trainer/model/mutateTrainerLearned'

interface AlgorithmsPageProps {
  algorithms: AlgorithmCollection[]
  viz: CaseViz
  puzzle: PuzzleId
  methodSlug?: string
}

export const AlgorithmsList = ({ algorithms, viz, puzzle, methodSlug }: AlgorithmsPageProps) => {
  const t = useTranslations('Index')
  const groups = useMemo(() => groupBy(algorithms, (algorithm) => algorithm.group), [algorithms])
  const [activeGroup, setActiveGroup] = useState<string | null>(null)
  const listRef = useRef<HTMLDivElement>(null)

  const router = useRouter()
  const { data: session } = useSession()
  const isAuthed = !!session?.user?.id
  const { learnedIds, mutate: mutateLearned } = useTrainerLearned(methodSlug, isAuthed)
  const learnedSet = useMemo(() => new Set(learnedIds), [learnedIds])

  const handleChooseGroup = (group: string | null) => {
    setActiveGroup(group)
    const list = listRef.current
    if (list && list.getBoundingClientRect().top < 0) list.scrollIntoView({ block: 'start' })
  }

  const handleToggleLearned = async (caseId: string) => {
    if (!methodSlug) return
    if (!isAuthed) {
      router.push('/sign-in')
      return
    }
    const wasLearned = learnedSet.has(caseId)
    const nextLearned = !wasLearned
    const optimistic = new Set(learnedIds)
    if (nextLearned) optimistic.add(caseId)
    else optimistic.delete(caseId)
    mutateLearned({ caseIds: Array.from(optimistic) }, { revalidate: false })
    try {
      await setTrainerLearned({ methodSlug, caseId, learned: nextLearned })
      await mutateLearned()
    } catch (err) {
      console.error('Failed to update learned:', err)
      mutateLearned()
    }
  }

  const displayedAlgs = activeGroup ? (groups[activeGroup] ?? []) : algorithms
  const groupNames = Object.keys(groups)
  const showLearned = isAuthed && !!methodSlug && algorithms.length > 0

  return (
    <>
      {groupNames.length > 1 && (
        <GroupFilter
          groups={groupNames.map((name) => ({ name, count: groups[name].length }))}
          total={algorithms.length}
          value={activeGroup}
          onChange={handleChooseGroup}
        />
      )}

      {showLearned && (
        <div className="flex items-center gap-3 py-3 text-sm tabular-nums">
          <span className="shrink-0">
            {t('TrainerPage.learned')} <span className="font-semibold">{learnedIds.length}</span> / {algorithms.length}
          </span>
          <div className="h-1.5 min-w-0 flex-1 overflow-hidden bg-foreground/10 sm:max-w-60" aria-hidden>
            <div
              className="h-full bg-success transition-[width] duration-500 ease-out"
              style={{ width: `${Math.min(100, (learnedIds.length / algorithms.length) * 100)}%` }}
            />
          </div>
        </div>
      )}

      <div
        ref={listRef}
        className="-mx-1 scroll-mt-18 divide-y divide-border/60 sm:mx-0 md:scroll-mt-32 md:border-t md:border-border/60"
      >
        {displayedAlgs.map((item) => (
          <AlgorithmCard
            algorithm={item}
            key={`${item.group}-${item.name}`}
            viz={viz}
            puzzle={puzzle}
            isLearned={learnedSet.has(item.id)}
            onToggleLearned={methodSlug ? () => handleToggleLearned(item.id) : undefined}
          />
        ))}
      </div>

      {methodSlug && (
        <div className="sticky bottom-0 z-30 -mx-3 flex justify-end border-t px-3 py-2 glass-60 backdrop-blur-md sm:-mx-4 sm:px-4 md:mx-0 md:px-0 md:py-3">
          <TrainerCTA
            methodSlug={methodSlug}
            group={activeGroup ? { name: activeGroup, caseIds: displayedAlgs.map((a) => a.id) } : null}
            className="w-full max-w-full md:w-auto"
          />
        </div>
      )}
    </>
  )
}
