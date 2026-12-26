import { useEffect, useRef, useState } from 'react'
import type { FreePlayEvent } from '@nexustimer/contracts'
import { useSession } from '@/shared/model/useSession'
import { useTranslations } from 'next-intl'
import { toast } from 'sonner'
import { AnimatePresence, motion } from 'motion/react'
import useTimer from '@/features/timer/model/useTimer'
import { useTimerStore } from '@/shared/model/timer/useTimerStore'
import { useSettingsStore } from '@/shared/model/settings/useSettingsStore'
import { useAudioTrigger } from '@/shared/model/useAudioTrigger'
import { useIsMobile } from '@/shared/model/use-mobile'
import { TimerMode, TimerStatus } from '@/features/timer/model/enums'
import { InspectionPenalty } from '@/features/timer/lib/inspection'
import { Cube } from '@/entities/cube/model/types'
import { type PendingSolve, useFreePlaySolveSubmit } from '@/features/free-play-room/model/useFreePlaySolveSubmit'
import { useScrambleSoundCue } from '@/features/free-play-room/model/useScrambleSoundCue'
import { useRoomStore } from '@/features/free-play-room/model/useRoomStore'
import { forgetReportedStatus, reportRoomStatus } from '@/features/free-play-room/model/room-actions'
import { toLocalTime } from '@/features/free-play-room/model/room-view'
import { maxManualTime } from '@/features/free-play-room/model/manual-time'
import ScrambleDisplay from '@/shared/ui/scramble-display/ui/ScrambleDisplay'
import { FitHeight } from '@/shared/ui/fit-height/FitHeight'
import { cn } from '@/shared/lib/utils'
import DisplayTime from '@/features/timer/ui/display-time'
import ManualModeForm from '@/features/timer/ui/ManualModeForm'
import ConfirmSolveModal from '@/features/free-play-room/ui/confirm-solve-modal'
import FreePlayStackmatListener from '@/features/free-play-room/ui/free-play-stackmat-listener'

const LONG_SCRAMBLE = 80

const LONG_TEXT =
  'text-base leading-normal [@media(min-height:700px)]:text-lg md:text-xl [@media(min-height:800px)]:lg:text-2xl [@media(max-height:480px)]:text-[15px] [@media(max-height:480px)]:leading-snug'

interface TimerTabProps {
  event: FreePlayEvent
  inspectionEnabled: boolean
  onInspectionChange: (enabled: boolean) => void
}

export default function TimerTab({ event, inspectionEnabled, onInspectionChange }: TimerTabProps) {
  const t = useTranslations('Multiplayer')

  const room = useRoomStore((state) => state.room)
  const clockOffset = useRoomStore((state) => state.clockOffset)
  const scramble = room?.round.scramble ?? ''
  const currentRound = room?.round.index ?? 0
  const { data: session } = useSession()
  const userId = session?.user?.id

  const { settings } = useSettingsStore()
  const isSolving = useTimerStore((state) => state.isSolving)
  const lastSolve = useTimerStore((state) => state.lastSolve)
  const timerStatus = useTimerStore((state) => state.timerStatus)
  const timerMode = useTimerStore((state) => state.timerMode)
  const { setTimerStatus, setIsSolving, setSolvingTime, setLastSolve, reset } = useTimerStore.getState()

  const [pending, setPending] = useState<PendingSolve | null>(null)
  const [hasSolvedCurrentScramble, setHasSolvedCurrentScramble] = useState(false)

  const isMobile = useIsMobile()
  const shouldPlaySound = useScrambleSoundCue(scramble)

  useAudioTrigger({
    audioSrc: '/sounds/new-round.mp3',
    trigger: shouldPlaySound && settings.sounds.newRound,
    autoplay: true
  })

  const mySolve = room?.solves.find((solve) => solve.userId === userId && solve.round === currentRound) ?? null
  const pendingSolve = pending
    ? (room?.solves.find((solve) => solve.userId === userId && solve.round === pending.round) ?? null)
    : null
  const modalOpen = pending !== null && pending.round === currentRound && pendingSolve?.penalty == null
  const disableTimer = Boolean(mySolve) || hasSolvedCurrentScramble || !scramble

  const isLong = scramble.length > LONG_SCRAMBLE

  const { sendTime, confirm, showResult, submitManual } = useFreePlaySolveSubmit()

  const finishSolve = (inspectionPenalty: InspectionPenalty = 'none') => {
    const time = sendTime(currentRound)
    if (time === null) return
    setHasSolvedCurrentScramble(true)
    setPending({ round: currentRound, time, scramble, inspectionPenalty })
  }

  const handleSubmitTime = async (args: { dnf: boolean; plus2: boolean; cubeId: string | null }) => {
    if (!pending) return
    setPending(null)
    await confirm(args, pending)
  }

  const handleManualSubmit = (msTime: number) => {
    if (msTime > maxManualTime(room, userId, clockOffset, Date.now())) {
      toast.error(t('manual-time-too-long'))
      return
    }
    submitManual(msTime)
    finishSolve()
  }

  useEffect(() => {
    if (!pending) return
    if (pendingSolve?.penalty) {
      showResult({ dnf: pendingSolve.penalty === 'dnf', plus2: pendingSolve.penalty === 'plus2' }, pending)
      setPending(null)
    } else if (pending.round !== currentRound) {
      setPending(null)
    }
  }, [pending, pendingSolve?.penalty, currentRound, showResult])

  const previousStatus = useRef(timerStatus)
  useEffect(() => {
    const changed = previousStatus.current !== timerStatus
    previousStatus.current = timerStatus
    if (!changed || !scramble || disableTimer) return
    if (timerStatus === TimerStatus.INSPECTING) reportRoomStatus('inspecting')
    else if (timerStatus === TimerStatus.SOLVING) reportRoomStatus('solving')
    else if (timerStatus === TimerStatus.IDLE) reportRoomStatus('idle')
  }, [timerStatus, disableTimer, scramble])

  const { inspectionTime, resetAll, resumeSolve, resumeInspection } = useTimer({
    onFinishSolve: async (penalty) => finishSolve(penalty),
    isSolving,
    setTimerStatus,
    selectedCube: disableTimer || modalOpen ? null : ({} as Cube),
    inspectionRequired: inspectionEnabled,
    setIsSolving,
    setSolvingTime,
    timerMode,
    settings: { timer: { holdToStart: false, inspectionTime: 15000 } }
  })

  useEffect(() => {
    setHasSolvedCurrentScramble(false)
    forgetReportedStatus()
    setSolvingTime(0)
    setLastSolve(null)
    reset()
    resetAll()
  }, [scramble, reset, setSolvingTime, setLastSolve, resetAll])

  useEffect(
    () => () => {
      setSolvingTime(0)
      setLastSolve(null)
      reset()
    },
    [reset, setSolvingTime, setLastSolve]
  )

  const resumedRound = useRef<string | null>(null)
  useEffect(() => {
    if (!room || !userId || !scramble) return
    const key = `${room.roomId}:${currentRound}`
    if (resumedRound.current === key) return

    // Deferred a tick: in development React remounts once, and that cleanup resets the timer store.
    const timer = setTimeout(() => {
      resumedRound.current = key
      const latest = useRoomStore.getState()
      const solve = latest.room?.solves.find((s) => s.userId === userId && s.round === currentRound)
      if (solve) {
        if (solve.penalty === null) setPending({ round: solve.round, time: solve.time, scramble })
        return
      }
      const me = latest.room?.players.find((player) => player.userId === userId)
      const { isSolving: solving, timerStatus: status } = useTimerStore.getState()
      if (!me || !latest.room || me.statusAt < latest.room.round.startsAt) return
      if (solving || status !== TimerStatus.IDLE) return
      const elapsed = Math.max(0, Date.now() - (me.statusAt - latest.clockOffset))
      if (me.status === 'solving') resumeSolve(elapsed)
      else if (me.status === 'inspecting') {
        onInspectionChange(true)
        resumeInspection(elapsed)
      }
    }, 0)
    return () => clearTimeout(timer)
  }, [room, userId, scramble, currentRound, resumeSolve, resumeInspection, onInspectionChange])

  return (
    <div className="flex h-full flex-col">
      <div
        id="touch"
        className="@container-[size] flex min-h-64 flex-1 flex-col items-center gap-3 px-4 py-3 md:px-6 [@media(max-height:480px)]:min-h-32 [@media(max-height:480px)]:flex-row"
      >
        <p
          aria-live="polite"
          className={cn(
            'scrollbar-hide shrink-0 text-center transition-opacity [@media(max-height:480px)]:max-h-full [@media(max-height:480px)]:basis-1/2 [@media(max-height:480px)]:overflow-y-auto',
            isLong ? 'max-w-5xl grow content-center' : 'max-w-3xl text-balance',
            disableTimer
              ? 'text-base text-balance text-muted-foreground'
              : cn('font-mono', isLong ? LONG_TEXT : 'text-lg leading-relaxed md:text-2xl'),
            isSolving && 'opacity-0'
          )}
        >
          {disableTimer ? t(scramble ? 'already-submitted' : 'waiting-scramble') : scramble}
        </p>

        <div
          className={cn(
            'flex min-h-24 w-full min-w-0 items-center gap-3',
            isLong
              ? 'shrink basis-[45cqh] flex-row-reverse md:gap-6 [@media(max-height:480px)]:basis-1/2'
              : 'flex-1 flex-col'
          )}
        >
          <FitHeight className={cn('min-h-20 min-w-0 flex-1', isLong && 'self-stretch')}>
            <AnimatePresence mode="wait">
              {timerMode === TimerMode.MANUAL && !disableTimer ? (
                <motion.div
                  key="manual"
                  className="mx-auto w-fit"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.2 }}
                >
                  <ManualModeForm onSubmit={handleManualSubmit} />
                </motion.div>
              ) : (
                <motion.div
                  key="display"
                  className="w-full"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <DisplayTime
                    isSolving={isSolving}
                    timerStatus={timerStatus}
                    lastSolve={lastSolve}
                    isMobile={isMobile}
                    inspectionTime={inspectionTime}
                    hideWhileSolving={settings.features.hideWhileSolving}
                    className="text-center"
                    inspectionRequired={inspectionEnabled}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </FitHeight>

          {timerMode === TimerMode.STACKMAT && (
            <FreePlayStackmatListener onFinish={handleManualSubmit} disabled={disableTimer} />
          )}

          <div
            aria-hidden
            className={cn(
              'pointer-events-none hidden max-h-full shrink-0 transition-opacity [@container(min-height:22rem)]:block',
              isLong ? 'aspect-4/3 w-[38cqw] max-w-72' : 'h-[26cqh] w-52',
              (isSolving || disableTimer) && 'opacity-0'
            )}
          >
            <ScrambleDisplay
              className="size-full"
              show={settings.features.scrambleImage && Boolean(scramble)}
              scramble={scramble}
              event={event}
            />
          </div>
        </div>
      </div>

      <ConfirmSolveModal
        isOpen={modalOpen}
        onClose={() => {}}
        category={event}
        time={pending?.time}
        minimumPenalty={pending?.inspectionPenalty}
        confirmBy={pendingSolve ? toLocalTime(pendingSolve.confirmBy, clockOffset) : undefined}
        onChoose={handleSubmitTime}
      />
    </div>
  )
}
