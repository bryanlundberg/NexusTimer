'use client'

import { useTranslations } from 'next-intl'
import type { SignUpValues } from '@/features/authentication/model/schemas'
import AuthScreen from '@/features/authentication/ui/AuthScreen'
import VerifyCodeForm from '@/features/authentication/ui/VerifyCodeForm'
import { useBackDismiss } from '@/shared/model/useBackDismiss'

interface Props {
  values: SignUpValues
  onChangeEmail: () => void
}

export default function SignUpVerifyStep({ values, onChangeEmail }: Props) {
  const t = useTranslations('Index.Auth')
  useBackDismiss({ open: true, onOpenChange: onChangeEmail })

  return (
    <AuthScreen title={t('verify-title')} subtitle={t('verify-description', { email: values.email })}>
      <VerifyCodeForm {...values} onChangeEmail={onChangeEmail} />
    </AuthScreen>
  )
}
