import type { RoomPlayer, RoomSnapshot, RoomSolve } from '@nexustimer/contracts'
import { toLivePlayers } from '@/features/free-play-room/model/live-players'

const player = (userId: string): RoomPlayer => ({
  userId,
  name: userId,
  image: null,
  joinedAt: 0,
  status: 'idle',
  statusAt: 0,
  online: true
})

const solve = (userId: string, round: number, time: number, penalty: RoomSolve['penalty'] = 'ok'): RoomSolve => ({
  userId,
  round,
  time,
  penalty,
  confirmBy: 0,
  submittedAt: 0
})

const room = (solves: RoomSolve[], round = 2): RoomSnapshot => ({
  roomId: 'room1',
  name: 'Sala',
  event: '3x3',
  private: false,
  maxRoundTime: 60,
  maxPlayers: 16,
  createdBy: 'ana',
  createdAt: 0,
  leaderId: 'ben',
  round: { index: round, scramble: 'R U', startsAt: 0, deadline: 0 },
  players: [player('ana'), player('ben'), player('caro')],
  solves,
  version: 1
})

const ids = (solves: RoomSolve[]) => toLivePlayers(room(solves)).map((entry) => entry.id)

describe('toLivePlayers', () => {
  it('returns nothing without a room', () => {
    expect(toLivePlayers(null)).toEqual([])
  })

  it('puts the fastest first, then DNFs, then players still to solve', () => {
    expect(ids([solve('caro', 2, 9000), solve('ana', 2, 5000, 'dnf')])).toEqual(['caro', 'ana', 'ben'])
  })

  it('keeps the join order between players still to solve', () => {
    expect(ids([])).toEqual(['ana', 'ben', 'caro'])
  })

  it('ranks with the +2 already added', () => {
    expect(ids([solve('ana', 2, 9000, 'plus2'), solve('ben', 2, 10_000)])).toEqual(['ben', 'ana', 'caro'])
  })

  it('counts the current round as a win only once everyone solved it', () => {
    const solves = [solve('ana', 1, 8000), solve('ana', 2, 8000), solve('ben', 2, 9000)]
    const winsOf = (all: RoomSolve[]) => toLivePlayers(room(all)).find((entry) => entry.id === 'ana')?.wins
    expect(winsOf(solves)).toBe(1)
    expect(winsOf([...solves, solve('caro', 2, 9500)])).toBe(2)
  })

  it('marks the room leader', () => {
    expect(toLivePlayers(room([])).filter((entry) => entry.isLeader)).toHaveLength(1)
  })
})
