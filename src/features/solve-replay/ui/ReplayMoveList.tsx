'use client'

import type { ReactNode } from 'react'
import { cn } from '@/shared/lib/utils'
import ReplayPhaseRow from '@/features/solve-replay/ui/ReplayPhaseRow'
import type { MoveSpan, PhaseRange } from '@/features/solve-replay/lib/replayTimeline'

interface ReplayMoveListProps {
  label: string
  moves: readonly string[]
  index: number
  onSelect: (index: number) => void
  lines?: readonly PhaseRange[]
  activeLine?: number
  groups?: readonly MoveSpan[]
}

export default function ReplayMoveList({
  label,
  moves,
  index,
  onSelect,
  lines = [],
  activeLine = -1,
  groups = []
}: ReplayMoveListProps) {
  const current = index - 1

  const move = (i: number) => (
    <button
      key={i}
      type="button"
      onClick={() => onSelect(i + 1)}
      className={cn(
        'px-[0.3em] py-0.5 transition-colors duration-[var(--dur-fast)] hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring',
        i === current
          ? 'bg-foreground text-background hover:text-background'
          : i < current
            ? 'text-foreground'
            : 'text-muted-foreground'
      )}
    >
      {moves[i]}
    </button>
  )

  const tokens = (start: number, end: number) => {
    const out: ReactNode[] = []
    let i = start
    while (i < end) {
      const group = groups.find((span) => span.start === i && span.end <= end)
      if (group) {
        const members: ReactNode[] = []
        for (let k = group.start; k < group.end; k++) members.push(move(k))
        out.push(
          <span
            key={`g${i}`}
            className="inline-flex whitespace-nowrap rounded-br-[0.4em] bg-primary/15 px-[0.15em] [corner-shape:bevel]"
          >
            {members}
          </span>
        )
        i = group.end
      } else {
        out.push(move(i))
        i++
      }
    }
    return out
  }

  return (
    <section aria-label={label} className="w-full font-display text-lg leading-snug font-medium pointer-coarse:text-xl">
      {lines.length > 0 ? (
        <ol className="flex flex-col">
          {lines.map((line, i) => (
            <ReplayPhaseRow key={line.key} range={line} active={i === activeLine} onSelect={onSelect}>
              {tokens(line.start, line.end)}
            </ReplayPhaseRow>
          ))}
        </ol>
      ) : (
        <div className="flex flex-wrap justify-center gap-1">{tokens(0, moves.length)}</div>
      )}
    </section>
  )
}
