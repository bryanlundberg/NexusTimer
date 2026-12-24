import type { ReactNode } from 'react'
import { cn } from '@/shared/lib/utils'
import type { PhaseRange } from '@/features/solve-replay/lib/replayTimeline'

interface ReplayPhaseRowProps {
  range: PhaseRange
  active: boolean
  onSelect: (index: number) => void
  children: ReactNode
}

export default function ReplayPhaseRow({ range, active, onSelect, children }: ReplayPhaseRowProps) {
  return (
    <li className={cn('border-b border-border/60 pb-2 last:border-b-0', active && 'bg-foreground/5')}>
      <button
        type="button"
        aria-pressed={active}
        onClick={() => onSelect(range.start)}
        className="flex min-h-9 w-full items-center gap-2 px-2 text-left text-[15px] font-semibold outline-none hover:bg-foreground/5 focus-visible:ring-2 focus-visible:ring-ring active:bg-foreground/10 pointer-coarse:min-h-11"
      >
        <span aria-hidden className={cn('size-2.5 shrink-0', range.lineClass)} />
        {range.name}
        <span className="ms-auto font-display tabular-nums">{range.label}</span>
      </button>
      {range.end > range.start && <div className="flex flex-wrap gap-x-0.5 px-2">{children}</div>}
    </li>
  )
}
