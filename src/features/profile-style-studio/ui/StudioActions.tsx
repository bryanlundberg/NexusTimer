import { useTranslations } from 'next-intl'
import { Button, buttonVariants } from '@/components/ui/button'
import { ShuffleGlyph } from '@/components/ui/glyph-icons'
import { Link } from '@/shared/config/i18n/navigation'

interface StudioActionsProps {
  canRemove: boolean
  onScramble: () => void
  onSave: () => void
  onRemove: () => void
}

export function StudioActions({ canRemove, onScramble, onSave, onRemove }: StudioActionsProps) {
  const t = useTranslations('Index.ProfileStyle')

  return (
    <div className="grid grid-cols-[1fr_auto_1fr] gap-2 lg:grid-cols-2">
      <Button type="button" variant="outline" onClick={onScramble} className="h-11 gap-2 lg:col-span-2">
        <ShuffleGlyph className="size-4" />
        {t('scramble')}
      </Button>
      {canRemove ? (
        <Button type="button" variant="ghost" onClick={onRemove} className="h-11">
          {t('remove')}
        </Button>
      ) : (
        <Link href="/account" className={buttonVariants({ variant: 'ghost', className: 'h-11' })}>
          {t('cancel')}
        </Link>
      )}
      <Button type="button" onClick={onSave} className="h-11">
        {t('save')}
      </Button>
    </div>
  )
}
