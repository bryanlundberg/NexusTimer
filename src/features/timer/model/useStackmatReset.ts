import { useEffect, useRef } from 'react'
import type { StackmatState } from '@nexustimer/stackmat'
import { useTimerStore } from '@/shared/model/timer/useTimerStore'

export function useStackmatReset(state: StackmatState) {
  const { setLastSolve, setSolvingTime } = useTimerStore.getState()
  const prevIdleTimeRef = useRef(0)

  useEffect(() => {
    if (state.running) {
      prevIdleTimeRef.current = state.timeMs
      return
    }

    const prevIdleTime = prevIdleTimeRef.current
    prevIdleTimeRef.current = state.timeMs

    if (prevIdleTime > 0 && state.timeMs === 0) {
      setLastSolve(null)
      setSolvingTime(0)
    }
  }, [state.timeMs, state.running, setLastSolve, setSolvingTime])
}
