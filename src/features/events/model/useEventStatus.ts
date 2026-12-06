'use client'

import { useCallback, useState } from 'react'
import useSWR from 'swr'
import type { EventClaimResponse, EventStatusResponse } from '@nexustimer/contracts'
import { apiPost } from '@/shared/api/client'
import { fetcher } from '@/shared/lib/fetcher'
import { useSession } from '@/shared/model/useSession'
import { useActiveEvent } from './useActiveEvent'

export const EVENT_STATUS_URL = '/api/v1/events/active'

export function useEventStatus() {
  const { event, dayKey } = useActiveEvent()
  const { status: sessionStatus } = useSession()
  const signedIn = sessionStatus === 'authenticated'
  const key = event && signedIn ? `${EVENT_STATUS_URL}?event=${event.id}&day=${dayKey}` : null

  const { data, isLoading, mutate } = useSWR<EventStatusResponse>(key, fetcher, {
    revalidateOnFocus: false,
    revalidateIfStale: false
  })
  const [isClaiming, setIsClaiming] = useState(false)

  const claim = useCallback(async () => {
    if (!event) return null
    setIsClaiming(true)
    try {
      const result = await apiPost<EventClaimResponse>(`/api/v1/events/${event.id}/claim`, {})
      await mutate({ status: result.status }, { revalidate: false })
      return result
    } finally {
      setIsClaiming(false)
    }
  }, [event, mutate])

  return {
    event,
    signedIn,
    sessionLoading: sessionStatus === 'loading',
    status: data?.status ?? null,
    isLoading,
    isClaiming,
    claim,
    refresh: mutate
  }
}
