'use client'

import { useTranslations } from 'next-intl'
import type { LeaderboardSolve } from '@nexustimer/contracts'
import { PlayGlyph } from '@/components/ui/glyph-icons'
import { cn } from '@/shared/lib/utils'
import { PODIUM_COLOR, PODIUM_TEXT } from '@/shared/const/podium'

const STEP_HEIGHT = ['h-24', 'h-18', 'h-13'] as const

interface LeaderboardPodiumStepProps {
  solve: LeaderboardSolve
  place: number
  onOpen: () => void
}

export default function LeaderboardPodiumStep({ solve, place, onOpen }: LeaderboardPodiumStepProps) {
  const t = useTranslations('Index.LeaderboardsPage.table')
  const hasReplay = Boolean(solve.replay?.moves?.length)
  const rank = (
    <span className={cn('font-display text-3xl font-bold leading-none', PODIUM_TEXT[place])}>{place + 1}</span>
  )
  const className = cn('flex w-full items-center justify-center gap-3 border-t-2 bg-foreground/5', STEP_HEIGHT[place])
  const style = { borderTopColor: PODIUM_COLOR[place] }

  if (!hasReplay) {
    return (
      <div className={className} style={style}>
        {rank}
      </div>
    )
  }

  return (
    <button
      type="button"
      aria-label={t('watch-replay')}
      title={t('watch-replay')}
      onClick={(event) => {
        event.stopPropagation()
        onOpen()
      }}
      className={cn(
        className,
        'cursor-pointer outline-none transition-colors hover:bg-foreground/10 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring active:bg-foreground/15'
      )}
      style={style}
    >
      {rank}
      <PlayGlyph className="size-4" />
    </button>
  )
}
