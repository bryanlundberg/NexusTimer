'use client'
import { useTimerStore } from '@/shared/model/timer/useTimerStore'
import { useTranslations } from 'next-intl'
import * as React from 'react'
import { useEffect } from 'react'
import TimerContainer from '@/features/timer/ui/TimerContainer'
import TimerHeaderCollapse from '@/features/timer/ui/TimerHeaderCollapse'
import TimerChromeHider from '@/features/timer/ui/TimerChromeHider'
import HeaderTimer from '@/features/timer/ui/HeaderTimer'
import { MainTimer } from '@/features/timer/ui/MainTimer'
import TimerWidgets from '@/features/timer/ui/TimerWidgets'
import ScrambleModal from '@/features/timer/ui/ScrambleModal'
import CoreHeader from '@/shared/ui/core-header/ui/CoreHeader'
import { PageBody } from '@/shared/ui/page-body/PageBody'
import TimerSolvesRail from '@/features/timer-solves-rail/ui/TimerSolvesRail'
import FocusModeExitButton from '@/features/focus-mode/ui/FocusModeExitButton'
import { useFocusModeStore } from '@/features/focus-mode/model/useFocusModeStore'
import { useScreenWakeLock } from '@/shared/model/useScreenWakeLock'
import { onScrambleReady, takeScramble } from '@/shared/lib/timer/scramblePool'
import { TimerStatus } from '@/features/timer/model/enums'
import useTimerShortcuts from '@/features/timer/model/useTimerShortcuts'

export default function TimerPage() {
  const resetTimerStore = useTimerStore((state) => state.reset)
  const registerScrambler = useTimerStore((state) => state.registerScrambler)
  const isFocusMode = useFocusModeStore((state) => state.isFocusMode)
  const exitFocusMode = useFocusModeStore((state) => state.exit)
  const t = useTranslations('Metadata.pages.timer')
  const tHomePage = useTranslations('Index.HomePage')

  useEffect(() => {
    resetTimerStore()
  }, [])

  useEffect(() => {
    registerScrambler(takeScramble)
    return onScrambleReady(() => {
      const { selectedCube, scramble, timerStatus, setNewScramble } = useTimerStore.getState()
      if (selectedCube && scramble === null && timerStatus === TimerStatus.IDLE) setNewScramble(selectedCube)
    })
  }, [registerScrambler])

  useEffect(() => exitFocusMode, [exitFocusMode])

  useScreenWakeLock()
  useTimerShortcuts()

  return (
    <div className="flex flex-col grow min-h-0 relative">
      <h1 className="sr-only">{t('meta-title')}</h1>
      {!isFocusMode && (
        <TimerHeaderCollapse>
          <CoreHeader breadcrumbs={[{ label: tHomePage('title'), href: '/app' }]} />
        </TimerHeaderCollapse>
      )}
      <FocusModeExitButton />
      <TimerChromeHider />
      <div className="flex grow min-h-0">
        <PageBody variant="data" className="flex flex-col grow min-w-0">
          <TimerContainer>
            <HeaderTimer />
            <MainTimer />
            <TimerWidgets />
          </TimerContainer>
        </PageBody>
        {!isFocusMode && <TimerSolvesRail />}
      </div>
      <ScrambleModal />
    </div>
  )
}
