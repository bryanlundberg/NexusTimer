import { Suspense } from 'react'
import { getTranslations } from 'next-intl/server'
import AuthDivider from '@/features/authentication/ui/AuthDivider'
import AuthFooterLink from '@/features/authentication/ui/AuthFooterLink'
import AuthLegalNotice from '@/features/authentication/ui/AuthLegalNotice'
import AuthScreen from '@/features/authentication/ui/AuthScreen'
import OAuthErrorMessage from '@/features/authentication/ui/OAuthErrorMessage'
import OAuthProviders from '@/features/authentication/ui/OAuthProviders'
import SignInForm from '@/features/authentication/ui/SignInForm'

export default async function SignInPage() {
  const t = await getTranslations('Index.Auth')

  return (
    <AuthScreen
      title={t('welcome-back')}
      subtitle={t('sign-in-subtitle')}
      footer={<AuthFooterLink href="/sign-up" prompt={t('no-account')} label={t('sign-up')} />}
    >
      <Suspense fallback={null}>
        <OAuthErrorMessage />
      </Suspense>
      <OAuthProviders />
      <AuthDivider label={t('or-use-email')} />
      <SignInForm />
      <AuthLegalNotice />
    </AuthScreen>
  )
}
