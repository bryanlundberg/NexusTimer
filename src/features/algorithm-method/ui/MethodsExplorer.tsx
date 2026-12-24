'use client'

import { useMemo, useState } from 'react'
import { useTranslations } from 'next-intl'
import { Button } from '@/components/ui/button'
import { useSession } from '@/shared/model/useSession'
import { useUserLearned } from '@/entities/trainer-learned/model/useUserLearned'
import { buildLearnedMethods } from '@/entities/trainer-learned/lib/buildLearnedMethods'
import { ALGORITHM_SETS } from '@/shared/const/algorithms-sets'
import CubeSearchInput from '@/features/search-cubes/ui/CubeSearchInput'
import AlgorithmMethod from '@/features/algorithm-method/ui/AlgorithmMethod'
import PuzzleFilter from '@/features/algorithm-method/ui/PuzzleFilter'
import {
  PUZZLE_LABELS,
  countAlgorithms,
  filterMethods,
  groupByPuzzle,
  type MethodPuzzle
} from '@/features/algorithm-method/model/method-filters'

export default function MethodsExplorer() {
  const t = useTranslations('Index.AlgorithmsPage')
  const tInputs = useTranslations('Index.Inputs')
  const [selected, setSelected] = useState<MethodPuzzle[]>([])
  const [query, setQuery] = useState('')

  const { data: session } = useSession()
  const { data: learned } = useUserLearned(session?.user?.id ?? '')
  const learnedBySlug = useMemo(() => {
    const views = buildLearnedMethods(learned?.methods).byPuzzle.flatMap((group) => group.methods)
    return new Map(views.map((view) => [view.set.slug, view.learnedCount]))
  }, [learned])

  const sets = useMemo(() => filterMethods(ALGORITHM_SETS, selected, query), [selected, query])
  const groups = useMemo(() => groupByPuzzle(sets), [sets])

  const clear = () => {
    setSelected([])
    setQuery('')
  }

  return (
    <div className="mb-8">
      <div className="flex md:max-w-md">
        <CubeSearchInput value={query} onChange={setQuery} />
      </div>

      <div className="-mx-4 mt-2 max-md:sticky max-md:top-14 max-md:z-40 max-md:border-b max-md:glass-60 max-md:backdrop-blur-md md:mx-0 md:mt-3">
        <PuzzleFilter value={selected} onChange={setSelected} />
      </div>

      <p aria-live="polite" className="mt-4 text-sm text-muted-foreground tabular-nums">
        {sets.length > 0
          ? t('filters.results', { sets: sets.length, algorithms: countAlgorithms(sets) })
          : tInputs('no-results')}
      </p>

      {sets.length === 0 && (
        <Button variant="outline" onClick={clear} className="mt-3 pointer-coarse:h-11">
          {t('filters.clear')}
        </Button>
      )}

      {groups.map((group) => (
        <section key={group.puzzle} aria-labelledby={`sets-${group.puzzle}`} className="mt-6">
          <h2 id={`sets-${group.puzzle}`} className="font-display text-xl font-bold tracking-tight">
            {PUZZLE_LABELS[group.puzzle]}
          </h2>
          <div className="mt-1 grid grid-cols-1 gap-x-8 sm:grid-cols-2 xl:grid-cols-3">
            {group.sets.map((set) => (
              <AlgorithmMethod key={set.slug} set={set} learned={learnedBySlug.get(set.slug) ?? 0} />
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}
