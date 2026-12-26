'use client'

import { useMemo } from 'react'
import formatTime from '@/shared/lib/formatTime'
import { useTranslations } from 'next-intl'
import { motion } from 'motion/react'
import { cn } from '@/shared/lib/utils'
import { PODIUM_CHIP } from '@/shared/const/podium'
import { FramedAvatar } from '@/entities/profile-style/ui/FramedAvatar'
import { calcAoFromWindow } from '@/shared/lib/statistics/getAoTolerance'
import { useRoomStore } from '@/features/free-play-room/model/useRoomStore'
import { useRoomStyles } from '@/features/free-play-room/model/useRoomStyles'
import { toPresence, toSolvesByUser } from '@/features/free-play-room/model/room-view'
import PlayerName from '@/features/free-play-room/ui/player-name'
import PlayerPlate from '@/features/free-play-room/ui/player-plate'

const ROUNDS_TO_SHOW = 5
const AVERAGE_OF = 5
const MIN_SOLVES_FOR_AVERAGE = 3
const DNF_AVERAGE = Number.POSITIVE_INFINITY

export default function ResultsTab() {
  const t = useTranslations('Multiplayer.results-tab')
  const tMultiplayer = useTranslations('Multiplayer')
  const room = useRoomStore((state) => state.room)
  const knownPlayers = useRoomStore((state) => state.knownPlayers)
  const onlineUsers = useMemo(() => toPresence(room), [room])
  const solves = useMemo(() => toSolvesByUser(room, knownPlayers), [room, knownPlayers])
  const styles = useRoomStyles()
  const currentRound = room?.round.index ?? 1

  // Compute the highest round index seen across all solves (for rooms created before round tracking)
  const maxRoundInSolves = Object.values(solves).reduce((max, userSolves) => {
    return Object.values(userSolves).reduce((m, s: any) => Math.max(m, s.roundIndex ?? 1), max)
  }, 1)
  const totalRounds = Math.max(currentRound, maxRoundInSolves)

  // Rounds to display: last ROUNDS_TO_SHOW
  const startRound = Math.max(1, totalRounds - ROUNDS_TO_SHOW + 1)
  const visibleRounds = Array.from({ length: totalRounds - startRound + 1 }, (_, i) => startRound + i)

  // Build per-user data with solve indexed by roundIndex
  const usersData = Object.entries(solves).map(([userId, userSolves]) => {
    const allSolves = Object.values(userSolves) as any[]

    // Build a map roundIndex → solve
    const solveByRound: Record<number, (typeof allSolves)[0] | null> = {}
    allSolves.forEach((s) => {
      solveByRound[s.roundIndex] = s
    })

    const onlineUser = onlineUsers.find((u) => u.id === userId)
    const solveWithName = allSolves.find((s) => s.userName)
    const userName = onlineUser?.name ?? solveWithName?.userName ?? tMultiplayer('anonymous')
    const userImage = onlineUser?.image ?? solveWithName?.userImage ?? null

    const validSolves = allSolves.filter((s) => !s.dnf)
    const allTimes = validSolves.map((s) => s.time)
    const best = allTimes.length ? Math.min(...allTimes) : null

    const recentSolves = allSolves.toSorted((a, b) => (b.roundIndex ?? 0) - (a.roundIndex ?? 0)).slice(0, AVERAGE_OF)
    const avg =
      recentSolves.length < MIN_SOLVES_FOR_AVERAGE
        ? null
        : Math.round(calcAoFromWindow(recentSolves, recentSolves.length)) || DNF_AVERAGE

    return { userId, userName, userImage, solveByRound, best, avg }
  })

  const byNullableTime = (a: number | null, b: number | null) =>
    a === b ? 0 : a === null ? 1 : b === null ? -1 : a - b
  const rankedUsers = usersData.toSorted((a, b) => byNullableTime(a.avg, b.avg) || byNullableTime(a.best, b.best))

  const roundWinnerTime = Object.fromEntries(
    visibleRounds.map((r) => {
      const times = usersData
        .map((p) => p.solveByRound[r])
        .filter((s) => s && !s.dnf)
        .map((s) => s.time as number)
      return [r, times.length > 1 ? Math.min(...times) : null]
    })
  ) as Record<number, number | null>

  const formatSolve = (s: any): { text: string; missed: boolean; dnf: boolean } => {
    if (!s) return { text: '-', missed: true, dnf: false }
    if (s.dnf) return { text: 'DNF', missed: false, dnf: true }
    const time = formatTime(s.time)
    return { text: s.plus2 ? `${time}+` : time, missed: false, dnf: false }
  }

  if (rankedUsers.length === 0) {
    return (
      <p className="grid h-full place-items-center px-6 text-center text-base text-muted-foreground">
        {tMultiplayer(room?.round.scramble ? 'how-to-play.step3' : 'waiting-scramble')}
      </p>
    )
  }

  return (
    <div className="px-4 py-3 md:px-6">
      <div aria-hidden className="hidden items-center gap-2.5 pb-1 text-[13px] text-muted-foreground @min-[44rem]:flex">
        <span className="flex-1">{t('cubers')}</span>
        {visibleRounds.map((round) => (
          <span key={round} className="w-13 text-right tabular-nums">
            R{round}
          </span>
        ))}
        <span className="w-13 text-right">{t('best')}</span>
        <span className="w-13 text-right">{t('average')}</span>
      </div>

      <ol>
        {rankedUsers.map((player, i) => {
          const styled = styles.get(player.userId)
          return (
            <motion.li
              key={player.userId}
              layout="position"
              className="flex flex-wrap items-center gap-x-3 gap-y-2.5 border-b border-border/50 py-3.5 last:border-b-0 @min-[44rem]:flex-nowrap @min-[44rem]:gap-2.5"
            >
              <span className="flex min-w-0 flex-1 items-center gap-3">
                <span
                  className={cn(
                    'grid size-7 shrink-0 place-items-center font-display text-sm font-bold tabular-nums',
                    PODIUM_CHIP[i] ?? 'text-muted-foreground'
                  )}
                >
                  {i + 1}
                </span>
                <PlayerPlate
                  player={{ id: player.userId, name: player.userName }}
                  styled={styled}
                  className={cn('gap-3 text-base font-semibold', styles.size > 0 && 'pl-2', styled && 'h-12 gap-5')}
                >
                  <FramedAvatar frame={styled?.style.frame ?? 'none'} seed={player.userId}>
                    {player.userImage ? (
                      <img
                        src={player.userImage}
                        alt=""
                        className="size-10 max-w-none shrink-0 rounded-full object-cover"
                      />
                    ) : (
                      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-muted text-sm font-semibold">
                        {(player.userName ?? '?')[0].toUpperCase()}
                      </span>
                    )}
                  </FramedAvatar>
                  <span className="flex min-w-0 items-center gap-1.5">
                    <PlayerName name={player.userName} styled={styled} />
                  </span>
                </PlayerPlate>
              </span>

              <span className="order-last flex w-full justify-between gap-2 @min-[44rem]:order-none @min-[44rem]:w-auto @min-[44rem]:gap-2.5">
                {visibleRounds.map((round) => {
                  const solve = player.solveByRound[round]
                  const { text, missed, dnf } = formatSolve(solve)
                  const isRoundWinner = !!solve && !solve.dnf && solve.time === roundWinnerTime[round]
                  return (
                    <span
                      key={round}
                      className="flex min-w-0 flex-1 flex-col text-sm @min-[44rem]:w-13 @min-[44rem]:flex-none @min-[44rem]:text-right"
                    >
                      <span className="text-xs text-muted-foreground tabular-nums @min-[44rem]:sr-only">R{round}</span>
                      <span
                        className={cn(
                          'tabular-nums',
                          missed && 'text-muted-foreground/50',
                          dnf && 'text-destructive',
                          isRoundWinner && 'font-semibold text-record'
                        )}
                      >
                        {text}
                      </span>
                    </span>
                  )
                })}
              </span>

              <span className="flex shrink-0 flex-col items-end @min-[44rem]:w-13">
                <span className="text-xs text-muted-foreground @min-[44rem]:sr-only">{t('best')}</span>
                <span className="text-base tabular-nums">{player.best != null ? formatTime(player.best) : '-'}</span>
              </span>
              <span className="flex shrink-0 flex-col items-end @min-[44rem]:w-13">
                <span className="text-xs text-muted-foreground @min-[44rem]:sr-only">{t('average')}</span>
                <span className="text-base font-semibold tabular-nums">
                  {player.avg === null ? '-' : player.avg === DNF_AVERAGE ? 'DNF' : formatTime(player.avg)}
                </span>
              </span>
            </motion.li>
          )
        })}
      </ol>
    </div>
  )
}
