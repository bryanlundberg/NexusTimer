import type { ReactNode } from 'react'
import { useTranslations } from 'next-intl'
import { Button } from '@/components/ui/button'
import { BulbGlyph, CheckGlyph, CircleGlyph, SkipForwardGlyph, UndoGlyph } from '@/components/ui/glyph-icons'

interface TrainerActionBarProps {
  isLearned: boolean
  undoTitle?: string
  onViewSolution: () => void
  onToggleLearned: () => void
  onSkip: () => void
  onUndoLast?: () => void
  statsSlot?: ReactNode
}

const ACTION = 'h-12 min-w-12 px-0 lg:px-4'

export default function TrainerActionBar({
  isLearned,
  undoTitle,
  onViewSolution,
  onToggleLearned,
  onSkip,
  onUndoLast,
  statsSlot
}: TrainerActionBarProps) {
  const t = useTranslations('Index.TrainerPage')
  const learnedLabel = isLearned ? t('actions.markedAsLearned') : t('actions.markAsLearned')

  return (
    <div className="flex w-full items-center justify-center gap-2">
      <Button variant="outline" onClick={onViewSolution} className="h-12 min-w-0 flex-1 px-3 sm:flex-none sm:px-5">
        <BulbGlyph className="size-5" />
        <span className="truncate">{t('actions.viewSolution')}</span>
      </Button>

      <Button
        variant="outline"
        haptic
        onClick={onToggleLearned}
        aria-pressed={isLearned}
        aria-label={learnedLabel}
        title={learnedLabel}
        className={ACTION}
      >
        {isLearned ? <CheckGlyph className="size-5 text-success" /> : <CircleGlyph className="size-5" />}
        <span className="hidden lg:inline">{learnedLabel}</span>
      </Button>

      <Button
        variant="outline"
        onClick={onUndoLast}
        disabled={!onUndoLast}
        aria-label={t('actions.undoLast')}
        title={undoTitle ?? t('actions.undoLast')}
        className={ACTION}
      >
        <UndoGlyph className="size-5" />
        <span className="hidden lg:inline">{t('actions.undoLast')}</span>
      </Button>

      <Button
        variant="outline"
        onClick={onSkip}
        aria-label={t('actions.skip')}
        title={t('actions.skip')}
        className={ACTION}
      >
        <SkipForwardGlyph className="size-5" />
        <span className="hidden lg:inline">{t('actions.skip')}</span>
      </Button>

      {statsSlot}
    </div>
  )
}
