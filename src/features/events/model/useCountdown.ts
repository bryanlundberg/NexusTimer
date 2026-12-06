'use client'

import { useEffect, useState } from 'react'
import { eventNow } from '@/features/events/lib/eventNow'

export function useCountdown(targetIso: string | null) {
  const [nowMs, setNowMs] = useState(() => eventNow())

  useEffect(() => {
    if (!targetIso) return
    const interval = window.setInterval(() => setNowMs(eventNow()), 30_000)
    return () => window.clearInterval(interval)
  }, [targetIso])

  if (!targetIso) return null
  const minutes = Math.max(0, Math.ceil((Date.parse(targetIso) - nowMs) / 60_000))
  return { hours: Math.floor(minutes / 60), minutes: minutes % 60 }
}
