import type { Solve } from '@/entities/solve/model/types'
import dayjs from '@/shared/lib/dayjs'
import formatTime from '@/shared/lib/formatTime'
import { cn } from '@/shared/lib/utils'
import SelectMark from '@/widgets/transfer-solves/ui/SelectMark'

interface TransferSolveRowProps {
  solve: Solve
  locale: string
  selected: boolean
  onToggle: () => void
}

export default function TransferSolveRow({ solve, locale, selected, onToggle }: TransferSolveRowProps) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={selected}
      onClick={onToggle}
      className={cn(
        'flex h-full w-full items-center gap-4 border-b border-border/50 px-3 text-left outline-none hover:bg-foreground/5 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset active:bg-foreground/15',
        selected && 'bg-foreground/10 hover:bg-foreground/10'
      )}
    >
      <SelectMark selected={selected} />
      <span className="font-display text-xl font-semibold tabular-nums">{formatTime(solve.time)}</span>
      {solve.dnf ? (
        <span className="text-sm font-bold text-destructive">DNF</span>
      ) : (
        solve.plus2 && <span className="text-sm font-bold text-destructive">+2</span>
      )}
      <span className="hidden min-w-0 flex-1 truncate font-mono text-sm md:block">{solve.scramble}</span>
      <span className="ms-auto shrink-0 text-[15px] tabular-nums">
        {dayjs(solve.endTime).locale(locale).format('LT')}
      </span>
    </button>
  )
}
