import { useEffect, useState } from 'react'
import { useLandingReducedMotion } from './useLandingReducedMotion'

export function useCycle(count: number, intervalMs: number, running: boolean) {
  const reduce = useLandingReducedMotion()
  const [index, setIndex] = useState(-1)

  useEffect(() => {
    if (!running || reduce) return
    const id = window.setInterval(() => setIndex((i) => (i + 1) % count), intervalMs)
    return () => clearInterval(id)
  }, [count, intervalMs, running, reduce])

  return reduce ? -1 : index
}
