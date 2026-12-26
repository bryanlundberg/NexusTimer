import { useTranslations } from 'next-intl'
import { buttonVariants } from '@/components/ui/button'
import { PaletteGlyph } from '@/components/ui/glyph-icons'
import { useUser } from '@/entities/user/model/useUser'
import { Link } from '@/shared/config/i18n/navigation'
import { paddleConfig } from '@/shared/config/paddle'
import { cn } from '@/shared/lib/utils'

const isDevelopment = process.env.NODE_ENV === 'development'

export function EditStyleLink({ userId }: { userId: string }) {
  const t = useTranslations('Index.ProfileStyle')
  const { data: user } = useUser(userId)

  if (!isDevelopment && !paddleConfig && !user?.plus) return null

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
