'use client'

import Image from 'next/image'
import { useSession } from '@/shared/model/useSession'
import { useTranslations } from 'next-intl'
import OAuthButton from '@/features/authentication/ui/OAuthButton'
import { signInWithProvider } from '@/features/authentication/model/sign-in-social'

export default function GoogleButton() {
  const { data: session } = useSession()
  const t = useTranslations('Index.Auth')

  if (session?.user?.id) return null

  return (
    <OAuthButton label={t('continue-google')} onClick={() => signInWithProvider('google')}>
      <Image src="/timer-logos/google.svg" alt="" width={20} height={20} />
    </OAuthButton>
  )
}
