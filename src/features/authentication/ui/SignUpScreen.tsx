'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import type { SignUpValues } from '@/features/authentication/model/schemas'
import AuthDivider from '@/features/authentication/ui/AuthDivider'
import AuthFooterLink from '@/features/authentication/ui/AuthFooterLink'
import AuthScreen from '@/features/authentication/ui/AuthScreen'
import OAuthProviders from '@/features/authentication/ui/OAuthProviders'
import SignUpDetailsStep from '@/features/authentication/ui/SignUpDetailsStep'
import SignUpVerifyStep from '@/features/authentication/ui/SignUpVerifyStep'

export default function SignUpScreen({ legalNotice }: { legalNotice: React.ReactNode }) {
  const t = useTranslations('Index.Auth')
  const [values, setValues] = useState<SignUpValues | null>(null)
  const [isVerifying, setIsVerifying] = useState(false)

  if (values && isVerifying) return <SignUpVerifyStep values={values} onChangeEmail={() => setIsVerifying(false)} />

  return (
    <AuthScreen
      title={t('create-account')}
      subtitle={t('sign-up-subtitle')}
      footer={<AuthFooterLink href="/sign-in" prompt={t('have-account')} label={t('sign-in')} />}
    >
      <OAuthProviders />
      <AuthDivider label={t('or-use-email')} />
      <SignUpDetailsStep
        initialValues={values}
        onSuccess={(next) => {
          setValues(next)
          setIsVerifying(true)
        }}
      />
      {legalNotice}
    </AuthScreen>
  )
}
