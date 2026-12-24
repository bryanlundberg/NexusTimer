import type { RoomSnapshot } from '@nexustimer/contracts'
import type { KnownPlayer } from '@/features/free-play-room/model/room-state'
import {
  type RoomPresence,
  type RoomSolveView,
  toPresence,
  toSolvesByUser
} from '@/features/free-play-room/model/room-view'

export interface LivePlayer extends RoomPresence {
  solve: RoomSolveView | null
  wins: number
  isLeader: boolean
}

type SolvesByUser = Record<string, Record<string, RoomSolveView>>

function winsByUser(solves: SolvesByUser, lastRound: number): Record<string, number> {
  const wins: Record<string, number> = {}
  for (let round = 0; round <= lastRound; round++) {
    let bestTime = Infinity
    let winner: string | null = null
    for (const [userId, rounds] of Object.entries(solves)) {
      const solve = rounds[String(round)]
      if (!solve || solve.dnf || solve.time >= bestTime) continue
      bestTime = solve.time
      winner = userId
    }
    if (winner) wins[winner] = (wins[winner] ?? 0) + 1
  }
  return wins
}

const rank = ({ solve }: LivePlayer) => (!solve ? Infinity : solve.dnf ? Number.MAX_SAFE_INTEGER : solve.time)

export function toLivePlayers(room: RoomSnapshot | null, known: Record<string, KnownPlayer> = {}): LivePlayer[] {
  if (!room) return []
  const solves = toSolvesByUser(room, known)
  const round = room.round.index
  const presence = toPresence(room)
  const roundComplete = presence.every((player) => solves[player.id]?.[String(round)])
  const wins = winsByUser(solves, roundComplete ? round : round - 1)

  return presence
    .map((player) => ({
      ...player,
      solve: solves[player.id]?.[String(round)] ?? null,
      wins: wins[player.id] ?? 0,
      isLeader: player.id === room.leaderId
    }))
    .toSorted((a, b) => {
      const left = rank(a)
      const right = rank(b)
      return left === right ? 0 : left - right
    })
}
