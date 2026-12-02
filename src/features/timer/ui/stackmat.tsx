'use client'
import { useTimerStore } from '@/shared/model/timer/useTimerStore'
import { useEffect, useRef } from 'react'
import { TimerStatus } from '@/features/timer/model/enums'
import useSolveData from '@/features/timer/model/useSolveData'
import { useStackmatReset } from '@/features/timer/model/useStackmatReset'
import { useStackmatTimer } from '@/features/timer/model/useStackmatTimer'

export default function Stackmat() {
  const { setTimerStatus, setIsSolving, setSolvingTime } = useTimerStore.getState()

  const state = useStackmatTimer()

  const { saveSolveManualMode } = useSolveData()
  const wasRunningRef = useRef(false)

  useStackmatReset(state)

  useEffect(() => {
    if (state.running) {
      setSolvingTime(state.timeMs)
    }
  }, [state.timeMs, state.running, setSolvingTime])

  useEffect(() => {
    const wasRunning = wasRunningRef.current
    wasRunningRef.current = state.running

    if (state.running && !wasRunning) {
      setIsSolving(true)
      setTimerStatus(TimerStatus.SOLVING)
    } else if (!state.running && wasRunning && state.timeMs > 0) {
      setIsSolving(false)
      setTimerStatus(TimerStatus.IDLE)
      void saveSolveManualMode(state.timeMs)
    }
  }, [state.running])

  return null
}
