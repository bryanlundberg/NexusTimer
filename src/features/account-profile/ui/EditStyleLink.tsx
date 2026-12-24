import { useTranslations } from 'next-intl'
import { buttonVariants } from '@/components/ui/button'
import { PaletteGlyph } from '@/components/ui/glyph-icons'
import { useProfileStyleStore } from '@/entities/profile-style/model/useProfileStyleStore'
import { Link } from '@/shared/config/i18n/navigation'
import { cn } from '@/shared/lib/utils'

const isDevelopment = process.env.NODE_ENV === 'development'

export function EditStyleLink({ userId }: { userId: string }) {
  const t = useTranslations('Index.ProfileStyle')
  const hasStyle = useProfileStyleStore((state) => !!state.saved[userId])

  if (!isDevelopment && !hasStyle) return null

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
