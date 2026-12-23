import type { RoomSolveView } from '@/features/free-play-room/model/room-view'
import formatTime from '@/shared/lib/formatTime'
import { cn } from '@/shared/lib/utils'

export default function RoundSolveTime({ solve, className }: { solve: RoomSolveView; className?: string }) {
  return (
    <span className={cn('font-semibold tabular-nums', solve.dnf && 'text-destructive', className)}>
      {solve.dnf ? 'DNF' : `${formatTime(solve.time)}${solve.plus2 ? '+' : ''}`}
    </span>
  )
}
