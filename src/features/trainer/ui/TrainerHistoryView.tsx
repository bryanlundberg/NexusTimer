'use client'

import { useMemo, useState } from 'react'
import { useSession } from '@/shared/model/useSession'
import { useTranslations } from 'next-intl'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { LayersGlyph, TargetGlyph } from '@/components/ui/glyph-icons'
import { Tabs, TabsContent } from '@/components/ui/tabs'
import ScrollableUnderlineTabs from '@/shared/ui/animated-tabs/ScrollableUnderlineTabs'
import TrainerMethodSelect from '@/features/trainer/ui/TrainerMethodSelect'
import TrainerCurrentCaseInfo from '@/features/trainer/ui/TrainerCurrentCaseInfo'
import TrainerMethodOverview from '@/features/trainer/ui/TrainerMethodOverview'
import TrainerSolveHistoryTable from '@/features/trainer/ui/TrainerSolveHistoryTable'
import TrainerProgressChart from '@/features/trainer/ui/TrainerProgressChart'
import { useTrainerStore } from '@/features/trainer/model/useTrainerStore'
import { useTrainerSession } from '@/features/trainer/model/useTrainerSession'
import { useTrainerSolvesPaginated } from '@/features/trainer/model/useTrainerSolvesPaginated'
import { useTrainerStats } from '@/features/trainer/model/useTrainerStats'
import { deleteTrainerSolve } from '@/features/trainer/model/mutateTrainerSolve'
import { buildVizConfig } from '@/features/trainer/lib/trainerUtils'
import { TRAINER_DEFAULT_TARGET_SECONDS } from '@/features/trainer/lib/constants'
import type { AlgorithmCollection } from '@/features/algorithms-list/model/types'
import { FULL_F2L_DEFAULT_TARGET_SECONDS, FULL_F2L_TRAINER_METHOD } from '@nexustimer/contracts'
import { formatMs } from '@/features/trainer/lib/trainerUtils'

export default function TrainerHistoryView() {
  const methodSlug = useTrainerStore((s) => s.methodSlug)
  return methodSlug === FULL_F2L_TRAINER_METHOD ? <FullF2lHistory /> : <AlgorithmTrainerHistory />
}

function AlgorithmTrainerHistory() {
  const t = useTranslations('Index.TrainerHistoryPage')

  const { set, currentCase } = useTrainerSession()
  const methodSlug = set.slug
  const setMethod = useTrainerStore((s) => s.setMethod)
  const targetSeconds = useTrainerStore((s) => s.targetByMethod[s.methodSlug] ?? TRAINER_DEFAULT_TARGET_SECONDS)

  const { data: session, status } = useSession()
  const isAuthed = !!session?.user?.id

  const [tab, setTab] = useState('method')
  const [deletingIds, setDeletingIds] = useState<Set<string>>(new Set())

  const caseById = useMemo(() => {
    const map = new Map<string, AlgorithmCollection>()
    for (const a of set.algorithms) map.set(a.id, a)
    return map
  }, [set])

  const currentVizConfig = useMemo(() => {
    if (!currentCase) return null
    return buildVizConfig(set.puzzle, currentCase.algs?.[0]?.moves ?? '', set.viz)
  }, [currentCase, set])

  const { stats, isLoading: statsLoading, mutate: mutateStats } = useTrainerStats(methodSlug, isAuthed)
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

  if (status === 'loading') return null

  if (!isAuthed) {
    return <div className="p-4 text-sm text-muted-foreground">{t('signInPrompt')}</div>
  }

  return (
    <div className="p-3 sm:p-4 flex flex-col gap-4 max-w-3xl mx-auto">
      <div className="flex items-center justify-center">
        <div className="w-full min-w-0 max-w-xs">
          <TrainerMethodSelect value={set.slug} onChange={setMethod} />
        </div>
      </div>

      <TrainerMethodOverview set={set} stats={stats} targetMs={targetSeconds * 1000} isLoading={statsLoading} />

      <Tabs value={tab} onValueChange={setTab} className="flex flex-col gap-3">
        <ScrollableUnderlineTabs
          items={[
            { value: 'method', icon: LayersGlyph, label: t('tabs.method') },
            { value: 'case', icon: TargetGlyph, label: t('tabs.currentCase') }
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

        <TabsContent value="case" className="flex flex-col gap-3">
          {currentCase ? (
            <>
              <TrainerCurrentCaseInfo
                algCase={currentCase}
                vizConfig={currentVizConfig}
                count={caseQuery.solves.length}
                reachedEnd={caseQuery.reachedEnd}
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
            <p className="text-xs text-muted-foreground py-1">{t('noCaseSelected')}</p>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}

function FullF2lHistory() {
  const t = useTranslations('Index.TrainerHistoryPage')
  const tTrainer = useTranslations('Index.TrainerPage.fullF2l')
  const setMethod = useTrainerStore((s) => s.setMethod)
  const { data: session, status } = useSession()
  const isAuthed = !!session?.user?.id
  const [deletingIds, setDeletingIds] = useState<Set<string>>(new Set())
  const { stats, isError: statsError, mutate: mutateStats } = useTrainerStats(FULL_F2L_TRAINER_METHOD, isAuthed)
  const query = useTrainerSolvesPaginated(FULL_F2L_TRAINER_METHOD, null, isAuthed)
  const targetSeconds = useTrainerStore(
    (s) => s.targetByMethod[FULL_F2L_TRAINER_METHOD] ?? stats?.targetSeconds ?? FULL_F2L_DEFAULT_TARGET_SECONDS
  )

  const handleDelete = async (id: string) => {
    setDeletingIds((prev) => new Set(prev).add(id))
    try {
      await deleteTrainerSolve(id)
      await Promise.all([mutateStats(), query.mutate()])
    } catch (error) {
      console.error('Failed to delete full F2L solve:', error)
      toast.error(tTrainer('deleteError'))
    } finally {
      setDeletingIds((prev) => {
        const next = new Set(prev)
        next.delete(id)
        return next
      })
    }
  }

  if (status === 'loading') return null
  if (!isAuthed) return <div className="p-4 text-sm text-muted-foreground">{t('signInPrompt')}</div>

  return (
    <div className="p-3 sm:p-4 flex flex-col gap-4 max-w-3xl mx-auto">
      <div className="w-full max-w-xs mx-auto">
        <TrainerMethodSelect value={FULL_F2L_TRAINER_METHOD} onChange={setMethod} />
      </div>
      {(statsError || query.isError) && (
        <div className="text-sm text-destructive" role="alert">
          {tTrainer('historyError')}{' '}
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              Promise.all([mutateStats(), query.mutate()]).catch((error) => {
                console.error('Failed to refresh full F2L history:', error)
                toast.error(tTrainer('historyError'))
              })
            }}
          >
            {tTrainer('retry')}
          </Button>
        </div>
      )}
      {stats && stats.totalSolves > 0 && (
        <div className="flex gap-6">
          <div>
            {t('overview.executions')}: {stats.totalSolves}
          </div>
          <div>
            {t('overview.average')}: {formatMs(stats.totalTimeMs / stats.totalSolves)}s
          </div>
          <div>
            {t('overview.bestSingle')}: {stats.bestSingleMs == null ? '—' : `${formatMs(stats.bestSingleMs)}s`}
          </div>
        </div>
      )}
      <TrainerProgressChart solves={query.solves} targetMs={targetSeconds * 1000} label={t('table.time')} />
      {!query.isError && (
        <TrainerSolveHistoryTable
          solves={query.solves}
          isLoading={query.isLoading}
          isLoadingMore={query.isLoadingMore}
          reachedEnd={query.reachedEnd}
          onLoadMore={query.loadMore}
          onDelete={handleDelete}
          deletingIds={deletingIds}
          emptyLabel={t('emptyMethod')}
          targetMs={targetSeconds * 1000}
        />
      )}
    </div>
  )
}
