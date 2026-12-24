import { Suspense } from 'react'
import { getTranslations } from 'next-intl/server'
import AuthFooterLink from '@/features/authentication/ui/AuthFooterLink'
import AuthScreen from '@/features/authentication/ui/AuthScreen'
import ResetPasswordContent from '@/features/authentication/ui/ResetPasswordContent'

export default async function ResetPasswordPage() {
  const t = await getTranslations('Index.Auth')

  return (
    <AuthScreen
      title={t('reset-password-title')}
      footer={<AuthFooterLink href="/sign-in" label={t('back-to-sign-in')} />}
    >
      <Suspense fallback={null}>
        <ResetPasswordContent />
      </Suspense>
    </AuthScreen>
  )
}
