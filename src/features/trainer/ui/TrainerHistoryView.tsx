'use client'

import { useMemo, useState } from 'react'
import { Link } from '@/shared/config/i18n/navigation'
import { buttonVariants } from '@/components/ui/button'
import { useSession } from '@/shared/model/useSession'
import { useTranslations } from 'next-intl'
import { Grid3Glyph, LayersGlyph, TargetGlyph } from '@/components/ui/glyph-icons'
import { Tabs, TabsContent } from '@/components/ui/tabs'
import ScrollableUnderlineTabs from '@/shared/ui/animated-tabs/ScrollableUnderlineTabs'
import TrainerMethodSelect from '@/features/trainer/ui/TrainerMethodSelect'
import TrainerCurrentCaseInfo from '@/features/trainer/ui/TrainerCurrentCaseInfo'
import TrainerMethodOverview from '@/features/trainer/ui/TrainerMethodOverview'
import TrainerSolveHistoryTable from '@/features/trainer/ui/TrainerSolveHistoryTable'
import TrainerCasePaceChart from '@/features/trainer/ui/TrainerCasePaceChart'
import { computeMethodOverview } from '@/features/trainer/lib/methodOverview'
import TrainerProgressChart from '@/features/trainer/ui/TrainerProgressChart'
import { useTrainerStore } from '@/features/trainer/model/useTrainerStore'
import { useTrainerSession } from '@/features/trainer/model/useTrainerSession'
import { useTrainerSolvesPaginated } from '@/features/trainer/model/useTrainerSolvesPaginated'
import { useTrainerStats } from '@/features/trainer/model/useTrainerStats'
import { deleteTrainerSolve } from '@/features/trainer/model/mutateTrainerSolve'
import { buildVizConfig } from '@/features/trainer/lib/trainerUtils'
import { TRAINER_DEFAULT_TARGET_SECONDS } from '@/features/trainer/lib/constants'
import type { AlgorithmCollection } from '@/features/algorithms-list/model/types'

export default function TrainerHistoryView() {
  const t = useTranslations('Index.TrainerHistoryPage')
  const tAuth = useTranslations('Index.Auth')

  const { set, currentCase: practicedCase } = useTrainerSession()
  const methodSlug = set.slug
  const setMethod = useTrainerStore((s) => s.setMethod)
  const targetSeconds = useTrainerStore((s) => s.targetByMethod[s.methodSlug] ?? TRAINER_DEFAULT_TARGET_SECONDS)

  const { data: session, status } = useSession()
  const isAuthed = !!session?.user?.id

  const [tab, setTab] = useState('method')
  const [viewedId, setViewedId] = useState<string | null>(null)
  const [deletingIds, setDeletingIds] = useState<Set<string>>(new Set())

  const caseById = useMemo(() => {
    const map = new Map<string, AlgorithmCollection>()
    for (const a of set.algorithms) map.set(a.id, a)
    return map
  }, [set])

  const currentCase = (viewedId && caseById.get(viewedId)) || practicedCase

  const currentVizConfig = useMemo(() => {
    if (!currentCase) return null
    return buildVizConfig(set.puzzle, currentCase.algs?.[0]?.moves ?? '', set.viz)
  }, [currentCase, set])

  const { stats, isLoading: statsLoading, mutate: mutateStats } = useTrainerStats(methodSlug, isAuthed)
  const overview = useMemo(() => computeMethodOverview(stats, set), [stats, set])
  const caseQuery = useTrainerSolvesPaginated(methodSlug, currentCase?.id, isAuthed)
  const methodQuery = useTrainerSolvesPaginated(methodSlug, null, isAuthed)

  const handleDeleteSolve = async (id: string) => {
    setDeletingIds((prev) => new Set(prev).add(id))
    try {
      await deleteTrainerSolve(id)
      await Promise.all([mutateStats(), caseQuery.mutate(), methodQuery.mutate()])
    } catch (err) {
      console.error('Failed to delete solve:', err)
    } finally {
      setDeletingIds((prev) => {
        const next = new Set(prev)
        next.delete(id)
        return next
      })
    }
  }

  const changeMethod = (slug: string) => {
    setMethod(slug)
    setTab('method')
  }

  const openCase = (caseId: string) => {
    setViewedId(caseId)
    setTab('case')
    document.getElementById('trainer-history-tabs')?.scrollIntoView({ block: 'start' })
  }

  if (status === 'loading') return null

  if (!isAuthed) {
    return (
      <div className="mx-auto flex max-w-3xl flex-col items-start gap-4 p-4">
        <p className="text-base">{t('signInPrompt')}</p>
        <Link href="/sign-in" className={buttonVariants({ size: 'lg' })}>
          {tAuth('sign-in')}
        </Link>
      </div>
    )
  }

  return (
    <div className="p-4 flex flex-col gap-6 max-w-3xl mx-auto">
      <div className="w-full sm:max-w-xs">
        <TrainerMethodSelect value={set.slug} onChange={changeMethod} />
      </div>

      {statsLoading ? (
        <div className="h-40 animate-pulse bg-foreground/5" />
      ) : (
        <TrainerMethodOverview set={set} overview={overview} targetMs={targetSeconds * 1000} onSelectCase={openCase} />
      )}

      <Tabs
        id="trainer-history-tabs"
        value={tab}
        onValueChange={setTab}
        className="flex scroll-mt-2 flex-col gap-5 md:scroll-mt-16"
      >
        <ScrollableUnderlineTabs
          items={[
            { value: 'method', icon: LayersGlyph, label: t('tabs.method') },
            { value: 'case', icon: TargetGlyph, label: currentCase?.name ?? t('tabs.currentCase') },
            ...(overview.ranked.length > 1 ? [{ value: 'cases', icon: Grid3Glyph, label: t('overview.coverage') }] : [])
          ]}
          activeValue={tab}
          layoutId="trainer-history-tab-indicator"
        />

        <TabsContent value="method" className="flex flex-col gap-3">
          <TrainerProgressChart solves={methodQuery.solves} targetMs={targetSeconds * 1000} label={t('table.time')} />
          <TrainerSolveHistoryTable
            solves={methodQuery.solves}
            isLoading={methodQuery.isLoading}
            isLoadingMore={methodQuery.isLoadingMore}
            reachedEnd={methodQuery.reachedEnd}
            onLoadMore={methodQuery.loadMore}
            onDelete={handleDeleteSolve}
            deletingIds={deletingIds}
            showCase
            caseById={caseById}
            puzzle={set.puzzle}
            vizDefaults={set.viz}
            emptyLabel={t('emptyMethod')}
            targetMs={targetSeconds * 1000}
          />
        </TabsContent>

        <TabsContent value="cases">
          <TrainerCasePaceChart
            ranked={overview.ranked}
            puzzle={set.puzzle}
            vizDefaults={set.viz}
            targetMs={targetSeconds * 1000}
            onSelectCase={openCase}
          />
        </TabsContent>

        <TabsContent value="case" className="flex flex-col gap-5">
          {currentCase && currentVizConfig ? (
            <>
              <TrainerCurrentCaseInfo
                algCase={currentCase}
                vizConfig={currentVizConfig}
                stats={stats?.cases?.[currentCase.id]}
              />
              <TrainerProgressChart solves={caseQuery.solves} targetMs={targetSeconds * 1000} label={t('table.time')} />
              <TrainerSolveHistoryTable
                solves={caseQuery.solves}
                isLoading={caseQuery.isLoading}
                isLoadingMore={caseQuery.isLoadingMore}
                reachedEnd={caseQuery.reachedEnd}
                onLoadMore={caseQuery.loadMore}
                onDelete={handleDeleteSolve}
                deletingIds={deletingIds}
                emptyLabel={t('emptyCase')}
                targetMs={targetSeconds * 1000}
              />
            </>
          ) : (
            <p className="py-4 text-base text-muted-foreground">{t('noCaseSelected')}</p>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
