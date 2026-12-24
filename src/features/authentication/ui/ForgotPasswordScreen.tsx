'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import AuthFooterLink from '@/features/authentication/ui/AuthFooterLink'
import AuthScreen from '@/features/authentication/ui/AuthScreen'
import ForgotPasswordForm from '@/features/authentication/ui/ForgotPasswordForm'
import ForgotPasswordSent from '@/features/authentication/ui/ForgotPasswordSent'

export default function ForgotPasswordScreen() {
  const t = useTranslations('Index.Auth')
  const [sent, setSent] = useState(false)

  if (sent) return <ForgotPasswordSent onChangeEmail={() => setSent(false)} />

  return (
    <AuthScreen
      title={t('forgot-password-title')}
      subtitle={t('forgot-password-subtitle')}
      footer={<AuthFooterLink href="/sign-in" label={t('back-to-sign-in')} />}
    >
      <ForgotPasswordForm onSent={() => setSent(true)} />
    </AuthScreen>
  )
}
