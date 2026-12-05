import { PlayGlyph } from '@/components/ui/glyph-icons'
import { useTranslations } from 'next-intl'
import { Button } from '@/components/ui/button'
import { Alg } from '@/features/algorithms-list/model/types'
import AlgorithmNotation from '@/shared/ui/algorithm-notation/AlgorithmNotation'

interface AlternativeRowProps {
  alt: Alg
  index: number
  onPreview: () => void
}

export default function AlternativeRow({ alt, index, onPreview }: AlternativeRowProps) {
  const t = useTranslations('Index.AlgorithmsPage')

  return (
    <div className="surface surface-panel surface-sm flex items-start gap-2 px-2 py-1.5 text-foreground">
      <span className="mt-1.5 w-10 shrink-0 text-[10px] uppercase tracking-wider text-muted-foreground sm:w-12">
        {alt.label ?? t('alt', { index })}
      </span>
      <AlgorithmNotation alg={alt.moves} className="block flex-1 min-w-0" />
      <Button
        variant="ghost"
        size="icon"
        className="size-7 shrink-0 text-muted-foreground hover:bg-foreground/10 hover:text-foreground pointer-coarse:size-10"
        onClick={(e) => {
          e.stopPropagation()
          onPreview()
        }}
        aria-label={t('play')}
        title={t('play')}
      >
        <PlayGlyph className="size-3.5" />
      </Button>
    </div>
  )
}
