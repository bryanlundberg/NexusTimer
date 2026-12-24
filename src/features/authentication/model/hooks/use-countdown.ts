'use client'

import { useCallback, useEffect, useState } from 'react'

export function useCountdown(seconds: number) {
  const [endsAt, setEndsAt] = useState(() => Date.now() + seconds * 1000)
  const [remaining, setRemaining] = useState(seconds)

  useEffect(() => {
    const update = () => {
      const left = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000))
      setRemaining(left)
      if (left === 0) clearInterval(timer)
    }
    const timer = setInterval(update, 500)
    update()
    return () => clearInterval(timer)
  }, [endsAt])

  const restart = useCallback(() => setEndsAt(Date.now() + seconds * 1000), [seconds])

  return { remaining, restart }
}
