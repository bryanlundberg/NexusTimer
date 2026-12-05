'use client'

import formatTime from '@/shared/lib/formatTime'
import { motion } from 'motion/react'
import { RadioGlyph, TrophyGlyph } from '@/components/ui/glyph-icons'
import { useTranslations } from 'next-intl'

interface LivePlayersPanelProps {
  onlineUsers: any[]
  solves: Record<string, Record<string, any>>
  currentRound: number
  sessionUserId?: string
}

function computeWins(solves: Record<string, Record<string, any>>, totalRounds: number): Record<string, number> {
  const wins: Record<string, number> = {}
  for (let r = 0; r < totalRounds; r++) {
    let bestTime = Infinity
    let winnerId: string | null = null
    for (const [userId, userSolves] of Object.entries(solves)) {
      const solve = (Object.values(userSolves) as any[]).find((s) => s.roundIndex === r)
      if (!solve || solve.dnf) continue
      if (solve.time < bestTime) {
        bestTime = solve.time
        winnerId = userId
      }
    }
    if (winnerId) wins[winnerId] = (wins[winnerId] ?? 0) + 1
  }
  return wins
}

function PlayerCard({
  user,
  solve,
  wins,
  isSelf,
  index
}: {
  user: any
  solve: any
  wins: number
  isSelf: boolean
  index: number
}) {
  let timeText: string
  let colorClass: string

  if (solve) {
    if (solve.dnf) {
      timeText = 'DNF'
      colorClass = 'text-destructive'
    } else {
      timeText = formatTime(solve.time) + (solve.plus2 ? '+' : '')
      colorClass = 'text-success'
    }
  } else {
    timeText = '-'
    colorClass = 'text-muted-foreground/50'
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: 8 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.2, delay: index * 0.04 }}
      className={`relative flex items-center gap-2.5 px-3 py-2.5 border bg-card w-full ${
        isSelf ? 'border-primary/30 bg-primary/5' : 'border-border'
      }`}
    >
      {isSelf && <span aria-hidden className="absolute inset-y-2 left-0 w-0.5 bg-primary" />}
      <div className="shrink-0">
        {user.image ? (
          <img src={user.image} alt={user.name} className="h-7 w-7 rounded-full object-cover" />
        ) : (
          <div className="h-7 w-7 rounded-full bg-muted flex items-center justify-center text-xs font-medium">
            {(user.name ?? '?')[0].toUpperCase()}
          </div>
        )}
      </div>
      <div className="min-w-0 flex flex-col flex-1">
        <div className="flex items-center gap-1">
          <span className="text-xs font-medium truncate leading-tight">{user.name ?? '?'}</span>
          {wins > 0 && (
            <span className="flex items-center gap-0.5 text-record shrink-0">
              <TrophyGlyph className="size-2.5" />
              <span className="text-[10px] font-bold leading-none">{wins}</span>
            </span>
          )}
        </div>
        <span className={`text-xs font-mono font-semibold leading-tight ${colorClass}`}>{timeText}</span>
      </div>
    </motion.div>
  )
}

export default function LivePlayersPanel({ onlineUsers, solves, currentRound, sessionUserId }: LivePlayersPanelProps) {
  const t = useTranslations('Multiplayer')

  if (!onlineUsers.length) return null

  // The current round counts towards wins only once everyone online has solved it,
  const currentRoundComplete = onlineUsers.every((user) => {
    const userSolves = solves[user.id] ?? {}
    return (Object.values(userSolves) as any[]).some((s) => s.roundIndex === currentRound)
  })
  const wins = computeWins(solves, currentRoundComplete ? currentRound + 1 : currentRound)

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-1.5 px-1 pb-1 border-b border-border">
        <RadioGlyph className="size-3 text-cube-red" />
        <span className="font-display text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
          {t('current-round')}
        </span>
      </div>
      {onlineUsers.map((user, i) => {
        const userSolves = solves[user.id] ?? {}
        const currentSolve = (Object.values(userSolves) as any[]).find((s) => s.roundIndex === currentRound) ?? null
        return (
          <PlayerCard
            key={user.id}
            user={user}
            solve={currentSolve}
            wins={wins[user.id] ?? 0}
            isSelf={user.id === sessionUserId}
            index={i}
          />
        )
      })}
    </div>
  )
}
