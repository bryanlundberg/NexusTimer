import { useEffect, useState } from 'react'
import {
  createStackmatTimer,
  IDLE_STACKMAT_STATE,
  type StackmatProtocol,
  type StackmatState
} from '@nexustimer/stackmat'

export function useStackmatTimer(protocol: StackmatProtocol = 'stackmat'): StackmatState {
  const [state, setState] = useState<StackmatState>(IDLE_STACKMAT_STATE)

  useEffect(() => {
    const timer = createStackmatTimer({ protocol })
    const unsubscribe = timer.onState(setState)
    timer.connect().catch(() => {})
    return () => {
      unsubscribe()
      void timer.disconnect()
    }
  }, [protocol])

  return state
}
