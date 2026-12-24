import { useMemo, useState } from 'react'
import type { CaseViz } from '@nexustimer/algorithms'
import type { PuzzleId } from '@/shared/types/puzzleViz'
import { ChevronDownGlyph, PlayGlyph } from '@/components/ui/glyph-icons'
import { useTranslations } from 'next-intl'

import { cn } from '@/shared/lib/utils'
import { useOverlayStore } from '@/shared/model/overlay-store/useOverlayStore'
import AlgorithmRender from '@/shared/ui/puzzle/AlgorithmRender'
import AlgorithmNotation from '@/shared/ui/algorithm-notation/AlgorithmNotation'
import AlgorithmModal from '@/features/algorithms-list/ui/algorithm-modal'
import ActionButton from '@/features/algorithms-list/ui/action-button'
import LearnedToggle from '@/features/algorithms-list/ui/learned-toggle'
import AlternativeRow from '@/features/algorithms-list/ui/alternative-row'
import { AlgorithmCollection } from '@/features/algorithms-list/model/types'

interface AlgorithmCardProps {
  algorithm: AlgorithmCollection
  viz: CaseViz
  puzzle: PuzzleId
  isLearned?: boolean
  onToggleLearned?: () => void
  className?: string
}

export default function AlgorithmCard({
  algorithm,
  viz,
  puzzle,
  isLearned,
  onToggleLearned,
  className
}: AlgorithmCardProps) {
  const t = useTranslations('Index.AlgorithmsPage')
  const { open } = useOverlayStore()
  const [expanded, setExpanded] = useState(false)

  const [primary, ...alternatives] = algorithm.algs
  const canExpand = alternatives.length > 0

  const vizConfig = useMemo(() => ({ puzzle, viz, alg: primary?.moves ?? '' }), [puzzle, viz, primary?.moves])

  const openPreview = (alg: string) => {
    open({
      id: 'algorithm-preview',
      component: <AlgorithmModal />,
      metadata: {
        name: `${algorithm.group}-${algorithm.name}`,
        cube: puzzle,
        stickering: viz.stickering,
        alg
      }
    })
  }

  return (
    <div className={className}>
      <div
        className={cn(
          'flex items-center gap-3 p-2 transition-colors sm:gap-5 sm:p-3',
          canExpand && 'cursor-pointer active:bg-foreground/5'
        )}
        onClick={() => canExpand && setExpanded((v) => !v)}
        onKeyDown={(e) => {
          if (!canExpand || e.target !== e.currentTarget) return
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            setExpanded((v) => !v)
          }
        }}
        role={canExpand ? 'button' : undefined}
        tabIndex={canExpand ? 0 : undefined}
        aria-expanded={canExpand ? expanded : undefined}
      >
        <div className="flex size-24 shrink-0 items-center justify-center overflow-hidden sm:size-28">
          <AlgorithmRender config={vizConfig} interactive width="100%" height="100%" className="size-full" />
        </div>

        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex min-w-0 items-baseline gap-2">
            <h3 className="shrink-0 font-display text-lg font-bold leading-tight">{algorithm.name}</h3>
            <span className="truncate text-[13px] text-muted-foreground">{algorithm.group}</span>
          </div>
          {primary?.moves ? (
            <AlgorithmNotation alg={primary.moves} className="block min-w-0 text-base sm:text-lg" />
          ) : (
            <span className="text-muted-foreground">--</span>
          )}
          {canExpand && (
            <span className="flex items-center gap-1 text-[13px] text-muted-foreground tabular-nums">
              {t('more-algs', { count: alternatives.length })}
              <ChevronDownGlyph className={cn('size-3.5 shrink-0 transition-transform', expanded && 'rotate-180')} />
            </span>
          )}
        </div>

        <div className="flex shrink-0 flex-col gap-1.5 sm:flex-row">
          {onToggleLearned && <LearnedToggle learned={isLearned} onClick={onToggleLearned} />}
          <ActionButton icon={PlayGlyph} label={t('play')} onClick={() => primary && openPreview(primary.moves)} />
        </div>
      </div>

      {expanded && canExpand && (
        <div className="mx-2 divide-y divide-border/60 border-t border-border/60 pb-1 sm:mx-3 sm:ml-36">
          {alternatives.map((alt, i) => (
            <AlternativeRow key={alt.id} alt={alt} index={i + 2} onPreview={() => openPreview(alt.moves)} />
          ))}
        </div>
      )}
    </div>
  )
}
