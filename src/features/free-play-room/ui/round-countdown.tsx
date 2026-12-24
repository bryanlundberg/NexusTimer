import type * as React from 'react'
import { useTranslations } from 'next-intl'
import { toLocalTime } from '@/features/free-play-room/model/room-view'
import { useRoomStore } from '@/features/free-play-room/model/useRoomStore'
import { cn } from '@/shared/lib/utils'
import { useCountdown } from '@/shared/model/useCountdown'

const ENDING_MS = 10_000

export default function RoundCountdown({ children }: { children?: React.ReactNode }) {
  const t = useTranslations('Multiplayer')
  const room = useRoomStore((state) => state.room)
  const clockOffset = useRoomStore((state) => state.clockOffset)
  const { mmss, remainingMs } = useCountdown(room ? toLocalTime(room.round.deadline, clockOffset) : undefined)

  if (!room) return null

  const durationMs = room.maxRoundTime * 1000
  const progress = remainingMs !== undefined && durationMs > 0 ? Math.min(1, Math.max(0, remainingMs / durationMs)) : 0
  const isEnding = remainingMs !== undefined && remainingMs <= ENDING_MS
  const isWaiting = room.round.scramble === null

  return (
    <div className="shrink-0">
      <div className="flex h-11 items-center gap-1 px-2 text-sm md:px-3">
        {children}
        <span
          className={cn(
            'ml-auto min-w-0 truncate px-2 text-muted-foreground',
            children && !isWaiting && 'max-lg:sr-only'
          )}
        >
          {t(isWaiting ? 'waiting-scramble' : 'next-round-starts-in')}
        </span>
        {!isWaiting && (
          <span
            className={cn(
              'ml-auto shrink-0 px-2 font-display text-xl font-semibold tabular-nums transition-colors',
              isEnding && 'text-destructive'
            )}
          >
            {mmss}
          </span>
        )}
      </div>
      <div className="h-1 w-full overflow-hidden bg-muted" aria-hidden>
        <div
          className={cn(
            'h-full origin-left transition-[scale,background-color] duration-1000 ease-linear motion-reduce:transition-none',
            isEnding ? 'bg-destructive' : 'bg-primary'
          )}
          style={{ scale: `${progress} 1` }}
        />
      </div>
    </div>
  )
}
