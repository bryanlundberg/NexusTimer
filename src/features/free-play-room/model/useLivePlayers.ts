import { useMemo } from 'react'
import { toLivePlayers } from '@/features/free-play-room/model/live-players'
import { useRoomStore } from '@/features/free-play-room/model/useRoomStore'

export function useLivePlayers() {
  const room = useRoomStore((state) => state.room)
  const knownPlayers = useRoomStore((state) => state.knownPlayers)
  return useMemo(() => toLivePlayers(room, knownPlayers), [room, knownPlayers])
}
