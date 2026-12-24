'use client'

import { useTranslations } from 'next-intl'
import { cn } from '@/shared/lib/utils'
import { triggerHaptic } from '@/shared/model/useHaptics'
import { CubeColorDot } from '@/shared/ui/category-badge/CubeColorDot'
import {
  PUZZLE_COUNTS,
  PUZZLE_LABELS,
  PUZZLE_ORDER,
  togglePuzzle,
  type MethodPuzzle
} from '@/features/algorithm-method/model/method-filters'

interface PuzzleFilterProps {
  value: MethodPuzzle[]
  onChange: (puzzles: MethodPuzzle[]) => void
}

const chipClass = (active: boolean) =>
  cn(
    'flex h-10 shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap px-3 text-sm font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring active:bg-foreground/15 pointer-coarse:h-11',
    active ? 'bg-foreground text-background' : 'bg-foreground/5 hover:bg-foreground/10'
  )

export default function PuzzleFilter({ value, onChange }: PuzzleFilterProps) {
  const t = useTranslations('Index.AlgorithmsPage.filters')

  const choose = (puzzles: MethodPuzzle[]) => {
    triggerHaptic()
    onChange(puzzles)
  }

  return (
    <div
      role="group"
      aria-label={t('puzzle')}
      className="flex gap-1.5 overflow-x-auto px-4 py-1.5 scrollbar-hide md:flex-wrap md:p-0"
    >
      <button
        type="button"
        aria-pressed={value.length === 0}
        onClick={() => choose([])}
        className={chipClass(value.length === 0)}
      >
        {t('all')}
      </button>
      {PUZZLE_ORDER.map((puzzle) => {
        const active = value.includes(puzzle)
        return (
          <button
            key={puzzle}
            type="button"
            aria-pressed={active}
            onClick={() => choose(togglePuzzle(value, puzzle))}
            className={chipClass(active)}
          >
            <CubeColorDot category={puzzle} />
            {PUZZLE_LABELS[puzzle]}
            <span className="tabular-nums opacity-60">{PUZZLE_COUNTS[puzzle]}</span>
          </button>
        )
      })}
    </div>
  )
}
