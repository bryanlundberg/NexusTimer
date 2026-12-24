'use client'

import Image from 'next/image'
import { useSession } from '@/shared/model/useSession'
import { useTranslations } from 'next-intl'
import OAuthButton from '@/features/authentication/ui/OAuthButton'
import { signInWithProvider } from '@/features/authentication/model/sign-in-social'

export default function DiscordButton() {
  const { data: session } = useSession()
  const t = useTranslations('Index.Auth')

  if (session?.user?.id) return null

  return (
    <OAuthButton label={t('continue-discord')} onClick={() => signInWithProvider('discord')}>
      <Image src="/timer-logos/discord.png" alt="" width={22} height={22} className="dark:brightness-0 dark:invert" />
    </OAuthButton>
  )
}
