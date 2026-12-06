'use client'

import { useEffect, useState } from 'react'
import { activeDailyClaimEvent, eventDayKey, nextEventDayMs, type DailyClaimEvent } from '@nexustimer/contracts'
import { eventNow } from '@/features/events/lib/eventNow'

export function useActiveEvent(): { event: DailyClaimEvent | null; dayKey: string } {
  const [nowMs, setNowMs] = useState(() => eventNow())

  useEffect(() => {
    const timeout = window.setTimeout(() => setNowMs(eventNow()), nextEventDayMs(nowMs) - eventNow() + 1000)
    return () => window.clearTimeout(timeout)
  }, [nowMs])

  return { event: activeDailyClaimEvent(nowMs), dayKey: eventDayKey(nowMs) }
}
