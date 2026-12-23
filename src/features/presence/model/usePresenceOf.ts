import { useEffect, useSyncExternalStore } from 'react'
import { presenceStore, watchPresence, type PresenceView } from '@/features/presence/model/presence-store'

const MAX_WATCHED = 60

export function usePresenceOf(userIds: string[]): (userId: string) => PresenceView {
  const key = userIds.slice(0, MAX_WATCHED).join(',')

  useEffect(() => {
    if (key) return watchPresence(key.split(','))
  }, [key])

  useSyncExternalStore(presenceStore.subscribe, presenceStore.getVersion, () => 0)

  return (userId) => presenceStore.get(userId).state
}
