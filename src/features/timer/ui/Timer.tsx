import { useTimerStore } from '@/shared/model/timer/useTimerStore'
import { useSettingsStore } from '@/shared/model/settings/useSettingsStore'
import useTimer from '@/features/timer/model/useTimer'
import { ReactNode } from 'react'
import useSolveData from '@/features/timer/model/useSolveData'
import QuickActions from '@/features/manage-solves/ui/QuickActions'
import DisplayContainer from '@/features/timer/ui/display-container'
import DisplayTime from '@/features/timer/ui/display-time'
import { useAudioTrigger } from '@/shared/model/useAudioTrigger'
import { useIsMobile } from '@/shared/model/use-mobile'
import { TimerMode, TimerStatus } from '@/features/timer/model/enums'
import { useSolveMoment } from '@/features/timer/model/useSolveMoment'
import { useBackToCancel } from '@/features/timer/model/useBackToCancel'
import { withoutPlus2 } from '@/entities/solve/lib/penalty'
import CtrlPadsIndicator from '@/features/timer/ui/CtrlPadsIndicator'
export default function Timer({ children }: { children?: ReactNode }) {
  const settings = useSettingsStore((store) => store.settings)
  const selectedCube = useTimerStore((store) => store.selectedCube)
  const isSolving = useTimerStore((store) => store.isSolving)
  const lastSolve = useTimerStore((store) => store.lastSolve)
  const timerStatus = useTimerStore((store) => store.timerStatus)
  const timerStatistics = useTimerStore((store) => store.timerStatistics)
  const setLastSolve = useTimerStore((store) => store.setLastSolve)
  const setTimerStatus = useTimerStore((store) => store.setTimerStatus)
  const setIsSolving = useTimerStore((store) => store.setIsSolving)
  const setSolvingTime = useTimerStore((store) => store.setSolvingTime)
  const timerMode = useTimerStore((store) => store.timerMode)

  const { saveSolveMainTimer } = useSolveData()

  const { inspectionTime, cancelAttempt } = useTimer({
    onFinishSolve: (penalty) => saveSolveMainTimer(penalty),
    onCancelAttempt: () => setSolvingTime(lastSolve ? withoutPlus2(lastSolve.time, lastSolve.plus2) : 0),
    isSolving,
    setTimerStatus,
    selectedCube,
    inspectionRequired: settings.timer.inspection,
    setIsSolving,
    setSolvingTime,
    timerMode,
    settings,
    touchAnywhereWhileActive: true
  })

  const isHardwareTimer = timerMode === TimerMode.STACKMAT || timerMode === TimerMode.STACKMAT_BLUETOOTH
  useBackToCancel(!isHardwareTimer && (isSolving || timerStatus !== TimerStatus.IDLE), cancelAttempt)

  const isMobile = useIsMobile()
  const { isPersonalBest } = useSolveMoment()

  const isBestTime = timerStatistics.global.best === lastSolve?.time && !isSolving && settings.sounds.newPersonalBest

  useAudioTrigger({
    audioSrc: '/sounds/new-record.mp3',
    trigger: isBestTime
  })

  return (
    <DisplayContainer>
      {selectedCube && (
        <DisplayTime
          isSolving={isSolving}
          timerStatus={timerStatus}
          lastSolve={lastSolve}
          isMobile={isMobile}
          inspectionTime={inspectionTime}
          hideWhileSolving={settings.features.hideWhileSolving}
          inspectionRequired={settings.timer.inspection && !isHardwareTimer}
          isRecord={isPersonalBest}
        />
      )}
      {selectedCube && timerMode === TimerMode.KEYBOARD_STACKMAT && !isSolving && <CtrlPadsIndicator />}
      {lastSolve && settings.features.quickActionButtons && timerStatus === TimerStatus.IDLE && (
        <QuickActions
          solve={lastSolve}
          onDeleteSolve={() => setLastSolve(null)}
          hideCopyButton
          hideMoveToHistory
          hideTransferCollection
        />
      )}
      {children}
    </DisplayContainer>
  )
}
