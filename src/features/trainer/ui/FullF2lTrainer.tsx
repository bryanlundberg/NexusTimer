'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useTranslations } from 'next-intl'
import { toast } from 'sonner'
import {
  FULL_F2L_DEFAULT_TARGET_SECONDS,
  FULL_F2L_TARGET_OPTIONS,
  FULL_F2L_TRAINER_CASE,
  FULL_F2L_TRAINER_METHOD
} from '@nexustimer/contracts'
import { BarChartGlyph, SettingsGlyph } from '@/components/ui/glyph-icons'
import { Button, buttonVariants } from '@/components/ui/button'
import type { Cube } from '@/entities/cube/model/types'
import { TimerMode, TimerStatus } from '@/features/timer/model/enums'
import { useBackToCancel } from '@/features/timer/model/useBackToCancel'
import useTimer from '@/features/timer/model/useTimer'
import { formatMs } from '@/features/trainer/lib/trainerUtils'
import { deleteTrainerSolve } from '@/features/trainer/model/mutateTrainerSolve'
import { postTrainerSolve } from '@/features/trainer/model/postTrainerSolve'
import { patchTrainerTarget } from '@/features/trainer/model/patchTrainerTarget'
import { useTrainerStats } from '@/features/trainer/model/useTrainerStats'
import { useTrainerStore } from '@/features/trainer/model/useTrainerStore'
import { Link } from '@/shared/config/i18n/navigation'
import { requestScramble } from '@/shared/lib/timer/tnoodleClient'
import { useSession } from '@/shared/model/useSession'
import { useOverlayStore } from '@/shared/model/overlay-store/useOverlayStore'
import { useSettingsStore } from '@/shared/model/settings/useSettingsStore'
import { useTimerStore } from '@/shared/model/timer/useTimerStore'
import TrainerCurrentCase from './TrainerCurrentCase'
import TrainerMethodSelect from './TrainerMethodSelect'
import TrainerSettingsModal from './TrainerSettingsModal'
import TrainerEditTargetModal from './TrainerEditTargetModal'

const TRAINER_CUBE: Cube = {
  id: 'trainer',
  name: 'trainer',
  category: '3x3',
  solves: { session: [], all: [] },
  createdAt: 0,
  favorite: false
}

export default function FullF2lTrainer() {
  const t = useTranslations('Index.TrainerPage')
  const tSettings = useTranslations('Index.SettingsPage')
  const [scramble, setScramble] = useState<string | null>(null)
  const [scrambleError, setScrambleError] = useState(false)
  const [saving, setSaving] = useState(false)
  const [selectOpen, setSelectOpen] = useState(false)
  const [previousScramble, setPreviousScramble] = useState<string | null>(null)
  const requestId = useRef(0)
  const saveId = useRef(0)

  const setMethod = useTrainerStore((s) => s.setMethod)
  const stats = useTrainerStore((s) => s.caseStats[FULL_F2L_TRAINER_CASE])
  const lastSolve = useTrainerStore((s) => s.lastSolve)
  const recordSolve = useTrainerStore((s) => s.recordSolve)
  const attachLastSolveId = useTrainerStore((s) => s.attachLastSolveId)
  const undoLastSolve = useTrainerStore((s) => s.undoLastSolve)
  const hydrateMethodStats = useTrainerStore((s) => s.hydrateMethodStats)
  const setTargetSeconds = useTrainerStore((s) => s.setTargetSeconds)
  const { open } = useOverlayStore()
  const overlayOpen = useOverlayStore((s) => s.isOpen)

  const { data: session, status: sessionStatus } = useSession()
  const isAuthed = !!session?.user?.id
  const {
    stats: serverStats,
    isLoading,
    isError,
    mutate: mutateStats
  } = useTrainerStats(FULL_F2L_TRAINER_METHOD, isAuthed)

  const timerStatus = useTimerStore((s) => s.timerStatus)
  const solvingTime = useTimerStore((s) => s.solvingTime)
  const isSolving = useTimerStore((s) => s.isSolving)
  const setTimerStatus = useTimerStore((s) => s.setTimerStatus)
  const setIsSolving = useTimerStore((s) => s.setIsSolving)
  const setSolvingTime = useTimerStore((s) => s.setSolvingTime)
  const settings = useSettingsStore((s) => s.settings)
  const trainerSettings = useMemo(() => ({ ...settings, timer: { ...settings.timer, inspection: false } }), [settings])

  const nextScramble = useCallback(async () => {
    const id = ++requestId.current
    setScramble(null)
    setScrambleError(false)
    try {
      const next = await requestScramble('333')
      if (id !== requestId.current) return
      if (!next) throw new Error('Scramble generator returned no scramble')
      setScramble(next)
    } catch (error) {
      if (id !== requestId.current) return
      console.error('Failed to generate full F2L scramble:', error)
      setScrambleError(true)
    }
  }, [])

  useEffect(() => {
    useTimerStore.getState().reset()
    useTimerStore.getState().setSolvingTime(0)
    void nextScramble()
    return () => {
      requestId.current++
      saveId.current++
      useTimerStore.getState().reset()
    }
  }, [nextScramble])

  useEffect(() => {
    if (isAuthed && !isLoading && !isError && !saving) {
      hydrateMethodStats(FULL_F2L_TRAINER_METHOD, serverStats)
    }
  }, [isAuthed, isLoading, isError, saving, serverStats, hydrateMethodStats])

  const { cancelAttempt } = useTimer({
    isSolving,
    setTimerStatus,
    selectedCube: TRAINER_CUBE,
    inspectionRequired: false,
    setIsSolving,
    setSolvingTime,
    timerMode:
      scramble && !saving && sessionStatus !== 'loading' && !selectOpen && !overlayOpen
        ? TimerMode.NORMAL
        : TimerMode.MANUAL,
    settings: trainerSettings,
    touchAnywhereWhileActive: true,
    onCancelAttempt: () => setSolvingTime(lastSolve?.timeMs ?? 0),
    onFinishSolve: () => {
      const ms = Math.round(useTimerStore.getState().solvingTime)
      if (!scramble || ms <= 0) return
      const id = ++saveId.current
      setPreviousScramble(scramble)
      recordSolve(FULL_F2L_TRAINER_CASE, ms)
      void nextScramble()
      if (!isAuthed) return
      setSaving(true)
      postTrainerSolve({ methodSlug: FULL_F2L_TRAINER_METHOD, caseId: FULL_F2L_TRAINER_CASE, timeMs: ms })
        .then((result) => {
          if (id === saveId.current) attachLastSolveId(result.solve._id)
          return mutateStats().catch((error) => {
            console.error('Failed to refresh full F2L stats:', error)
            toast.error(t('fullF2l.statsError'))
          })
        })
        .catch((error) => {
          console.error('Failed to persist full F2L solve:', error)
          toast.error(t('fullF2l.saveError'))
          if (id === saveId.current) {
            const undone = undoLastSolve()
            setSolvingTime(undone?.prevStats?.last ?? 0)
            setPreviousScramble(null)
          }
        })
        .finally(() => {
          if (id === saveId.current) setSaving(false)
        })
    }
  })

  useBackToCancel(isSolving || timerStatus !== TimerStatus.IDLE, cancelAttempt)

  const handleUndo = () => {
    if (!previousScramble) return
    const undone = undoLastSolve()
    if (!undone) return
    requestId.current++
    setScramble(previousScramble)
    setScrambleError(false)
    setPreviousScramble(null)
    setSolvingTime(undone.prevStats?.last ?? 0)
    if (undone.persistedId) {
      const id = ++saveId.current
      setSaving(true)
      deleteTrainerSolve(undone.persistedId)
        .catch((error) => {
          console.error('Failed to delete full F2L solve:', error)
          toast.error(t('fullF2l.deleteError'))
        })
        .then(() =>
          mutateStats().catch((error) => {
            console.error('Failed to refresh full F2L stats:', error)
            toast.error(t('fullF2l.statsError'))
          })
        )
        .finally(() => {
          if (id === saveId.current) setSaving(false)
        })
    }
  }

  const openTarget = () => {
    const initial =
      useTrainerStore.getState().targetByMethod[FULL_F2L_TRAINER_METHOD] ?? FULL_F2L_DEFAULT_TARGET_SECONDS
    open({
      id: 'trainer-edit-target',
      component: (
        <TrainerEditTargetModal
          initial={initial}
          options={FULL_F2L_TARGET_OPTIONS}
          description={t('fullF2l.targetDescription')}
          onApply={(seconds) => {
            setTargetSeconds(seconds)
            if (isAuthed) {
              patchTrainerTarget(FULL_F2L_TRAINER_METHOD, seconds).catch((error) => {
                console.error('Failed to persist full F2L target:', error)
                useTrainerStore.setState((state) => ({
                  targetByMethod:
                    state.targetByMethod[FULL_F2L_TRAINER_METHOD] === seconds
                      ? { ...state.targetByMethod, [FULL_F2L_TRAINER_METHOD]: initial }
                      : state.targetByMethod
                }))
                toast.error(t('fullF2l.targetError'))
              })
            }
          }}
        />
      )
    })
  }

  const decimals = settings.timer.decimals
  const displayedTime = formatMs(
    timerStatus === TimerStatus.HOLDING || timerStatus === TimerStatus.READY ? 0 : solvingTime,
    decimals
  )

  return (
    <div id="touch" className="flex flex-col flex-1 relative">
      <div className="flex flex-col gap-4 w-full max-w-5xl mx-auto px-4 py-6 flex-1 min-h-0">
        <div className="flex items-center justify-center gap-2">
          <div className="w-full max-w-xs">
            <TrainerMethodSelect
              value={FULL_F2L_TRAINER_METHOD}
              onChange={setMethod}
              disabled={isSolving || timerStatus !== TimerStatus.IDLE}
              onOpenChange={setSelectOpen}
            />
          </div>
          <Button
            variant="ghost"
            size="icon"
            aria-label={tSettings('title')}
            title={tSettings('title')}
            disabled={isSolving || saving || timerStatus !== TimerStatus.IDLE}
            onClick={() =>
              open({
                id: 'trainer-settings',
                component: <TrainerSettingsModal onEditTarget={openTarget} />
              })
            }
          >
            <SettingsGlyph className="size-4" />
          </Button>
        </div>
        <p className="text-center text-sm text-muted-foreground">{t('fullF2l.instructions')}</p>
        <p className="text-center text-sm text-muted-foreground">{t('fullF2l.resetCube')}</p>
        {isError && (
          <p className="text-center text-sm text-destructive" role="alert">
            {t('fullF2l.statsError')}
          </p>
        )}
        {saving && (
          <p className="text-center text-sm text-muted-foreground" role="status">
            {t('fullF2l.saving')}
          </p>
        )}
        {!scramble && (
          <div className="text-center text-sm" role="status">
            {scrambleError ? (
              <>
                <span>{t('fullF2l.scrambleError')}</span>{' '}
                <Button variant="outline" size="sm" onClick={() => void nextScramble()}>
                  {t('fullF2l.retry')}
                </Button>
              </>
            ) : (
              t('fullF2l.loading')
            )}
          </div>
        )}
        <TrainerCurrentCase
          caseGroup=""
          caseName={t('fullF2l.title')}
          setup={scramble ?? ''}
          currentTime={displayedTime}
          timeColorClass={timerStatus === TimerStatus.READY ? 'text-timer-ready' : 'text-foreground'}
          best={stats?.best != null ? formatMs(stats.best, decimals) : undefined}
          ao5={stats?.ao5 != null ? formatMs(stats.ao5, decimals) : undefined}
          onSkip={scramble && timerStatus === TimerStatus.IDLE ? () => void nextScramble() : undefined}
          onUndoLast={
            lastSolve && previousScramble && !saving && timerStatus === TimerStatus.IDLE ? handleUndo : undefined
          }
          lastSolveTime={lastSolve ? formatMs(lastSolve.timeMs, decimals) : undefined}
          showLearned={false}
          statsSlot={
            isAuthed ? (
              <Link
                href="/algorithms/trainer/history"
                aria-label={t('methodStats')}
                title={t('methodStats')}
                className={buttonVariants({ size: 'sm' })}
              >
                <BarChartGlyph className="size-4 shrink-0" />
                <span className="hidden lg:inline">{t('methodStats')}</span>
              </Link>
            ) : undefined
          }
        />
      </div>
    </div>
  )
}
