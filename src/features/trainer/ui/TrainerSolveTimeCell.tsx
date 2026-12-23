'use client'

import { formatMs, timeDotClass } from '@/features/trainer/lib/trainerUtils'
import { cn } from '@/shared/lib/utils'

interface TrainerSolveTimeCellProps {
  timeMs: number
  targetMs?: number
}

export default function TrainerSolveTimeCell({ timeMs, targetMs }: TrainerSolveTimeCellProps) {
  return (
    <div className="flex items-center gap-2.5">
      <span className={cn('size-2 shrink-0', timeDotClass(timeMs, targetMs))} />
      <span className="font-display text-xl font-semibold leading-none tabular-nums">{formatMs(timeMs)}</span>
    </div>
  )
}
