'use client'

import { useTranslations } from 'next-intl'
import { PencilGlyph } from '@/components/ui/glyph-icons'
import { useRouter } from '@/shared/config/i18n/navigation'
import { Button } from '@/components/ui/button'
import { cn } from '@/shared/lib/utils'

export function EditProfileButton({ className }: { className?: string }) {
  const t = useTranslations('Index.PeoplePage')
  const router = useRouter()

  return (
    <Button
      variant="outline"
      size="sm"
      className={cn('gap-1.5 pointer-coarse:h-10', className)}
      onClick={() => router.push('/account')}
    >
      <PencilGlyph className="size-4" />
      {t('edit-profile')}
    </Button>
  )
}
