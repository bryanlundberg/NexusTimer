import { EyeGlyph, EyeOffGlyph } from '@/components/ui/glyph-icons'
import { useTranslations } from 'next-intl'
import { Button } from '@/components/ui/button'
import { cn } from '@/shared/lib/utils'

interface InspectionToggleButtonProps {
  enabled: boolean
  onToggle: () => void
}

export default function InspectionToggleButton({ enabled, onToggle }: InspectionToggleButtonProps) {
  const t = useTranslations('Multiplayer')
  const Icon = enabled ? EyeGlyph : EyeOffGlyph

  return (
    <Button
      variant="ghost"
      size="sm"
      aria-pressed={enabled}
      aria-label={enabled ? t('inspection-on') : t('inspection-off')}
      title={enabled ? t('inspection-on') : t('inspection-off')}
      className={cn('h-9 min-w-0 gap-2 px-3 pointer-coarse:h-11', enabled ? 'bg-primary/15' : 'text-muted-foreground')}
      onClick={onToggle}
    >
      <Icon className="size-4" />
      <span className="hidden truncate lg:inline">{enabled ? t('inspection-on') : t('inspection-off')}</span>
    </Button>
  )
}
