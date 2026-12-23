import { memo } from 'react'
import { useTranslations } from 'next-intl'
import { Link } from '@/shared/config/i18n/navigation'
import type { ALGORITHM_SET } from '@/shared/const/algorithms-sets'
import DifficultyBars from '@/features/algorithm-method/ui/DifficultyBars'
import MethodThumbnail from '@/features/algorithm-method/ui/MethodThumbnail'

interface AlgorithmMethodProps {
  set: ALGORITHM_SET
  learned?: number
}

function AlgorithmMethod({ set, learned = 0 }: AlgorithmMethodProps) {
  const t = useTranslations('Index')
  const { slug, title, subtitle, difficulty, algorithms } = set
  const total = algorithms.length

  return (
    <Link
      href={`/algorithms/${slug}`}
      className="group -mx-2 flex items-center gap-4 border-b border-border/60 px-2 py-3 outline-none transition-colors hover:bg-foreground/5 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring active:bg-foreground/10"
    >
      <MethodThumbnail set={set} />

      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <h3 className="font-display text-lg font-bold leading-tight tracking-tight">{title}</h3>
        <p className="text-[13px] leading-snug text-muted-foreground">{subtitle}</p>
        {learned > 0 && (
          <div className="mt-1 h-1.5 overflow-hidden bg-foreground/10" aria-hidden>
            <div className="h-full bg-success" style={{ width: `${(learned / total) * 100}%` }} />
          </div>
        )}
      </div>

      <div className="flex shrink-0 flex-col items-end gap-2">
        <span className="text-sm tabular-nums">
          {learned > 0 && <span className="sr-only">{t('TrainerPage.learned')} </span>}
          <span className="font-display text-lg font-semibold leading-none">
            {learned > 0 ? `${learned}/${total}` : total}
          </span>{' '}
          {learned === 0 && <span className="text-muted-foreground">{t('AlgorithmsPage.algs-unit')}</span>}
        </span>
        <DifficultyBars difficulty={difficulty} />
      </div>
    </Link>
  )
}

export default memo(AlgorithmMethod)
