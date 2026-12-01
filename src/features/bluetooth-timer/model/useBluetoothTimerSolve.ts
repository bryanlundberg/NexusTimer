import { useEffect, useRef } from 'react'
import type { GanTimerConnection } from 'smartcube-web-bluetooth'
import { ganTimerAction, type BluetoothTimerAction } from '@/features/bluetooth-timer/lib/ganTimerAction'
import { TimerStatus } from '@/features/timer/model/enums'
import { useTimerStore } from '@/shared/model/timer/useTimerStore'
import { withoutPlus2 } from '@/entities/solve/lib/penalty'

export function useBluetoothTimerSolve(connection: GanTimerConnection | null, onFinish: (timeMs: number) => void) {
  const latestOnFinish = useRef(onFinish)
  latestOnFinish.current = onFinish

  useEffect(() => {
    if (!connection) return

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

    const apply = (action: BluetoothTimerAction) => {
      const { setIsSolving, setTimerStatus, setSolvingTime, setLastSolve } = store()
      switch (action.type) {
        case 'status':
          setTimerStatus(action.status)
          return
        case 'start':
          stopClock()
          startedAt = performance.now()
          setSolvingTime(0)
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

    const subscription = connection.events$.subscribe({
      next: (event) => apply(ganTimerAction(event, startedAt !== null)),
      error: () => {
        if (startedAt !== null) cancelSolve()
        else store().setTimerStatus(TimerStatus.IDLE)
      }
    })

    return () => {
      subscription.unsubscribe()
      if (startedAt !== null) cancelSolve()
      else if (store().timerStatus !== TimerStatus.IDLE) store().setTimerStatus(TimerStatus.IDLE)
    }
  }, [connection])
}
