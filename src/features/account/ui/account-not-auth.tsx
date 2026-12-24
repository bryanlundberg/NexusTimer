'use client'

import { useTranslations } from 'next-intl'
import { buttonVariants } from '@/components/ui/button'
import AuthDivider from '@/features/authentication/ui/AuthDivider'
import AuthScreen from '@/features/authentication/ui/AuthScreen'
import DiscordButton from '@/features/authentication/ui/DiscordButton'
import GoogleButton from '@/features/authentication/ui/GoogleButton'
import { Link } from '@/shared/config/i18n/navigation'
import { cn } from '@/shared/lib/utils'

export default function AccountNotAuth() {
  const t = useTranslations('Index')

  return (
    <AuthScreen title={t('SettingsPage.account')} subtitle={t('Auth.sign-up-subtitle')}>
      <div className="flex flex-col gap-2">
        <GoogleButton />
        <DiscordButton />
      </div>
      <AuthDivider label={t('Auth.or-use-email')} />
      <Link href="/sign-in" className={cn(buttonVariants({ size: 'lg' }), 'h-12 w-full text-base')}>
        {t('Auth.sign-in')}
      </Link>
    </AuthScreen>
  )
}
