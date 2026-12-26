import { useShallow } from 'zustand/react/shallow'
import { useProfileStyles } from '@/entities/profile-style/model/useProfileStyles'
import type { RoomState } from '@/features/free-play-room/model/room-state'
import { useRoomStore } from '@/features/free-play-room/model/useRoomStore'

export function peopleIn({ room, knownPlayers }: Pick<RoomState, 'room' | 'knownPlayers'>): string[] {
  if (!room) return []
  const active = [...room.players, ...room.solves, ...(room.chat ?? [])].map(({ userId }) => userId)
  return [...new Set([...active, ...Object.keys(knownPlayers)])]
}

export function useRoomStyles() {
  return useProfileStyles(useRoomStore(useShallow(peopleIn)))
}
