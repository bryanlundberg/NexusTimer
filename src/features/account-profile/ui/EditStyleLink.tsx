import { useTranslations } from 'next-intl'
import { buttonVariants } from '@/components/ui/button'
import { PaletteGlyph } from '@/components/ui/glyph-icons'
import { Link } from '@/shared/config/i18n/navigation'
import { cn } from '@/shared/lib/utils'

export function EditStyleLink() {
  const t = useTranslations('Index.ProfileStyle')

  return (
    <Link
      href="/account/style"
      className={cn(buttonVariants({ variant: 'outline' }), 'gap-2 pointer-coarse:h-11 max-sm:flex-1')}
    >
      {t('edit')}
      <PaletteGlyph className="size-4" />
    </Link>
  )
}
