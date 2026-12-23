import { CheckGlyph, CircleGlyph } from '@/components/ui/glyph-icons'
import { useTranslations } from 'next-intl'
import { Button } from '@/components/ui/button'
import { cn } from '@/shared/lib/utils'

interface LearnedToggleProps {
  learned?: boolean
  onClick: () => void
  className?: string
}

export default function LearnedToggle({ learned, onClick, className }: LearnedToggleProps) {
  const t = useTranslations('Index.AlgorithmsPage.learned-toggle')
  const label = learned ? t('learned') : t('mark')

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      haptic
      aria-pressed={learned}
      aria-label={label}
      title={label}
      onClick={(e) => {
        e.stopPropagation()
        onClick()
      }}
      className={cn('size-11 px-0 sm:h-9 sm:w-auto sm:px-3 pointer-coarse:h-11', className)}
    >
      {learned ? <CheckGlyph className="size-4 text-success" /> : <CircleGlyph className="size-4" />}
      <span className="hidden sm:inline">{label}</span>
    </Button>
  )
}
