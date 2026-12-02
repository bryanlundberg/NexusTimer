import { useEffect, useRef } from 'react'
import { interpretTimerEvent, type TimerAction } from '@nexustimer/bluetooth-timer'
import { subscribeBluetoothTimerEvents } from '@/features/bluetooth-timer/model/useBluetoothTimerStore'
import { TimerStatus } from '@/features/timer/model/enums'
import { useTimerStore } from '@/shared/model/timer/useTimerStore'
import { withoutPlus2 } from '@/entities/solve/lib/penalty'

export function useBluetoothTimerSolve(connected: boolean, onFinish: (timeMs: number) => void) {
  const latestOnFinish = useRef(onFinish)
  latestOnFinish.current = onFinish

  useEffect(() => {
    if (!connected) return

    const store = () => useTimerStore.getState()
    let startedAt: number | null = null
    let frame: number | null = null

    const stopClock = () => {
      if (frame !== null) cancelAnimationFrame(frame)
      frame = null
      startedAt = null
    }

    const tick = () => {
      if (startedAt === null) return
      store().setSolvingTime(performance.now() - startedAt)
      frame = requestAnimationFrame(tick)
    }

    const cancelSolve = () => {
      stopClock()
      const { lastSolve, setIsSolving, setTimerStatus, setSolvingTime } = store()
      setIsSolving(false)
      setTimerStatus(TimerStatus.IDLE)
      setSolvingTime(lastSolve ? withoutPlus2(lastSolve.time, lastSolve.plus2) : 0)
    }

    const apply = (action: TimerAction) => {
      const { setIsSolving, setTimerStatus, setSolvingTime, setLastSolve } = store()
      switch (action.type) {
        case 'holding':
          setTimerStatus(TimerStatus.HOLDING)
          return
        case 'ready':
          setTimerStatus(TimerStatus.READY)
          return
        case 'idle':
          setTimerStatus(TimerStatus.IDLE)
          return
        case 'start':
          stopClock()
          startedAt = performance.now() - action.elapsedMs
          setSolvingTime(action.elapsedMs)
          setIsSolving(true)
          setTimerStatus(TimerStatus.SOLVING)
          frame = requestAnimationFrame(tick)
          return
        case 'finish':
          stopClock()
          setSolvingTime(action.timeMs)
          setIsSolving(false)
          setTimerStatus(TimerStatus.IDLE)
          latestOnFinish.current(action.timeMs)
          return
        case 'reset':
          setLastSolve(null)
          setSolvingTime(0)
          setTimerStatus(TimerStatus.IDLE)
          return
        case 'cancel':
          cancelSolve()
          return
      }
    }

    const unsubscribe = subscribeBluetoothTimerEvents((event) => apply(interpretTimerEvent(event, startedAt !== null)))

    return () => {
      unsubscribe()
      if (startedAt !== null) cancelSolve()
      else if (store().timerStatus !== TimerStatus.IDLE) store().setTimerStatus(TimerStatus.IDLE)
    }
  }, [connected])
}
