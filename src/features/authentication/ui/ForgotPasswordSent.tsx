'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { Button } from '@/components/ui/button'
import type { AuthFailure } from '@/features/authentication/model/auth-failure'
import { useCountdown } from '@/features/authentication/model/hooks/use-countdown'
import { useForgotPassword } from '@/features/authentication/model/hooks/use-forgot-password'
import { RESEND_SECONDS } from '@/features/authentication/model/resend-seconds'
import { useAuthEmail } from '@/features/authentication/model/use-auth-email'
import AuthFooterLink from '@/features/authentication/ui/AuthFooterLink'
import AuthFormError from '@/features/authentication/ui/AuthFormError'
import AuthScreen from '@/features/authentication/ui/AuthScreen'
import ResendButton from '@/features/authentication/ui/ResendButton'
import { useBackDismiss } from '@/shared/model/useBackDismiss'

interface Props {
  onChangeEmail: () => void
}

export default function ForgotPasswordSent({ onChangeEmail }: Props) {
  const t = useTranslations('Index.Auth')
  const email = useAuthEmail((state) => state.email)
  const { request, isLoading } = useForgotPassword()
  const { remaining, restart } = useCountdown(RESEND_SECONDS)
  const [error, setError] = useState<AuthFailure | null>(null)
  useBackDismiss({ open: true, onOpenChange: onChangeEmail })

  const resend = async () => {
    setError(null)
    const result = await request({ email })
    if (result.ok) restart()
    else setError(result.error)
  }

  return (
    <AuthScreen
      title={t('forgot-password-sent-title')}
      subtitle={t('forgot-password-sent-description', { email })}
      footer={<AuthFooterLink href="/sign-in" label={t('back-to-sign-in')} />}
    >
      <AuthFormError error={error} />
      <div className="flex flex-col gap-2">
        <ResendButton label={t('forgot-password-submit')} remaining={remaining} disabled={isLoading} onClick={resend} />
        <Button type="button" size="lg" variant="ghost" onClick={onChangeEmail} className="h-12 w-full text-base">
          {t('change-email')}
        </Button>
      </div>
    </AuthScreen>
  )
}
