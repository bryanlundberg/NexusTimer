'use client'

import { useMemo } from 'react'
import { useFormatter, useNow } from 'next-intl'
import { DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Solve } from '@/entities/solve/model/types'
import SolveDetails from '@/features/manage-solves/ui/SolveDetails'
import formatTime from '@/shared/lib/formatTime'
import { useOverlayStore } from '@/shared/model/overlay-store/useOverlayStore'
import { cn } from '@/shared/lib/utils'
import { AsideRecord } from '@/widgets/page-aside/lib/asideStats'
import { trimmedSolveIds } from '@/widgets/statistics-view/lib/trimmedSolveIds'

export default function AverageWindowModal({ record }: { record: AsideRecord }) {
  const format = useFormatter()
  const now = useNow({ updateInterval: 60_000 })
  const open = useOverlayStore((state) => state.open)
  const solves = useMemo(() => (record.window ?? []).toReversed(), [record])
  const trimmed = useMemo(() => trimmedSolveIds(solves, record.size), [solves, record.size])

  const openSolve = (solve: Solve) => {
    open({ id: 'solve-details', metadata: { ...solve }, component: <SolveDetails /> })
  }

  return (
    <DialogContent className="sm:max-w-md">
      <DialogHeader className="text-left">
        <DialogTitle className="flex items-baseline justify-between gap-3">
          <span className="text-lg font-semibold">Ao{record.size}</span>
          <span className="font-display text-4xl leading-none font-bold tabular-nums">{formatTime(record.value)}</span>
        </DialogTitle>
        <DialogDescription className="text-right">{format.relativeTime(record.at, now)}</DialogDescription>
      </DialogHeader>
      <ol className="grid max-h-[50dvh] grid-cols-3 gap-1.5 overflow-y-auto overscroll-contain scrollbar-hide sm:grid-cols-4">
        {solves.map((solve) => {
          const isTrimmed = trimmed.has(solve.id)
          const time = solve.dnf ? 'DNF' : formatTime(solve.time)
          return (
            <li key={solve.id} className="flex">
              <button
                type="button"
                onClick={() => openSolve(solve)}
                className={cn(
                  'min-h-11 w-full cursor-pointer truncate bg-foreground/5 px-1 font-display text-base font-medium tabular-nums outline-none transition-colors hover:bg-foreground/10 focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:ring-inset active:bg-foreground/15',
                  solve.dnf ? 'text-destructive' : isTrimmed ? 'text-muted-foreground' : 'text-foreground'
                )}
              >
                {isTrimmed ? `(${time})` : time}
              </button>
            </li>
          )
        })}
      </ol>
    </DialogContent>
  )
}
