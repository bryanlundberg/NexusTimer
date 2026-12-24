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
    <div className="flex items-center gap-3 py-1">
      <span className="w-12 shrink-0 text-[13px] text-muted-foreground">{alt.label ?? t('alt', { index })}</span>
      <AlgorithmNotation alg={alt.moves} className="block flex-1 min-w-0" />
      <Button
        variant="ghost"
        size="icon"
        className="size-9 shrink-0 pointer-coarse:size-11"
        onClick={(e) => {
          e.stopPropagation()
          onPreview()
        }}
        aria-label={t('play')}
        title={t('play')}
      >
        <PlayGlyph className="size-4" />
      </Button>
    </div>
  )
}
