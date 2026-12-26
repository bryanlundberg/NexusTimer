import { useTranslations } from 'next-intl'
import { Button, buttonVariants } from '@/components/ui/button'
import { Link } from '@/shared/config/i18n/navigation'
import { ScrambleButton } from './ScrambleButton'

interface StudioActionsProps {
  canRemove: boolean
  isSaving: boolean
  onScramble: () => void
  onSave: () => void
  onRemove: () => void
}

export function StudioActions({ canRemove, isSaving, onScramble, onSave, onRemove }: StudioActionsProps) {
  const t = useTranslations('Index.ProfileStyle')

  return (
    <div className="grid grid-cols-[1fr_auto_1fr] gap-2 lg:grid-cols-2">
      <ScrambleButton onScramble={onScramble} className="lg:col-span-2" />
      {canRemove ? (
        <Button type="button" variant="ghost" onClick={onRemove} disabled={isSaving} className="h-11">
          {t('remove')}
        </Button>
      ) : (
        <Link href="/account" className={buttonVariants({ variant: 'ghost', className: 'h-11' })}>
          {t('cancel')}
        </Link>
      )}
      <Button type="button" onClick={onSave} disabled={isSaving} className="h-11">
        {t('save')}
      </Button>
    </div>
  )
}
