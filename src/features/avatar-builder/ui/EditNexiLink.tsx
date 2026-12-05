'use client'

import { useTranslations } from 'next-intl'
import { PaletteGlyph } from '@/components/ui/glyph-icons'
import { buttonVariants } from '@/components/ui/button'
import { Link } from '@/shared/config/i18n/navigation'

export function EditNexiLink() {
  const t = useTranslations('Index.AvatarBuilder')

  return (
    <Link href="/account/avatar" className={buttonVariants({ variant: 'ghost', size: 'sm', className: 'gap-2' })}>
      <PaletteGlyph className="size-3.5" />
      {t('edit')}
    </Link>
  )
}
