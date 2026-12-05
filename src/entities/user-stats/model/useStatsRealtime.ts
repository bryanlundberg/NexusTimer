'use client'
import { useEffect } from 'react'
import { useSWRConfig } from 'swr'
import { useSession } from '@/shared/model/useSession'
import { subscribeRealtime } from '@/features/realtime/model/realtime-bus'

export function useStatsRealtime() {
  const { data: session } = useSession()
  const userId = session?.user?.id
  const { mutate } = useSWRConfig()

  useEffect(() => {
    if (!userId) return
    return subscribeRealtime((event) => {
      if (event.type === 'stats:updated') void mutate(`/api/v1/users/${userId}/stats`)
    })
  }, [userId, mutate])
}
