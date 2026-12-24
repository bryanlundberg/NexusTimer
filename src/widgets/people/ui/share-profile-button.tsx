'use client'

import { useTranslations } from 'next-intl'
import { ShareGlyph } from '@/components/ui/glyph-icons'
import { Button } from '@/components/ui/button'
import { useShareProfile } from '@/widgets/people/model/useShareProfile'

interface Props {
  userId: string
  name: string
  username?: string
}

export function ShareProfileButton({ userId, name, username }: Props) {
  const t = useTranslations('Index.SolvesPage')
  const shareProfile = useShareProfile(userId, name, username)

  return (
    <Button
      size="icon"
      variant="ghost"
      className="size-10 pointer-coarse:size-11"
      aria-label={t('share')}
      title={t('share')}
      onClick={shareProfile}
    >
      <ShareGlyph className="size-5" />
    </Button>
  )
}
