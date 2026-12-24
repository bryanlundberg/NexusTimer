'use client'

import { useSearchParams } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { Button, buttonVariants } from '@/components/ui/button'
import { SpinnerGlyph } from '@/components/ui/glyph-icons'
import { useValidateResetToken } from '@/features/authentication/model/hooks/use-validate-reset-token'
import AuthFormError from '@/features/authentication/ui/AuthFormError'
import ResetPasswordForm from '@/features/authentication/ui/ResetPasswordForm'
import { Link } from '@/shared/config/i18n/navigation'
import { cn } from '@/shared/lib/utils'

export default function ResetPasswordContent() {
  const t = useTranslations('Index')
  const oobCode = useSearchParams().get('oobCode')
  const { state, retry } = useValidateResetToken(oobCode)

  if (state.status === 'loading') {
    return <SpinnerGlyph aria-label={t('Auth.loading')} className="size-6 animate-spin" />
  }

  if (state.status === 'failed') {
    return (
      <>
        <AuthFormError error="network" />
        <Button size="lg" onClick={retry} className="h-12 w-full text-base">
          {t('Offline.retry')}
        </Button>
      </>
    )
  }

  if (state.status === 'invalid') {
    return (
      <>
        <AuthFormError error="invalid-or-expired-token" />
        <Link href="/forgot-password" className={cn(buttonVariants({ size: 'lg' }), 'h-12 w-full text-base')}>
          {t('Auth.forgot-password-submit')}
        </Link>
      </>
    )
  }

  return (
    <>
      <p className="text-base">{t('Auth.reset-password-for', { email: state.email })}</p>
      <ResetPasswordForm oobCode={oobCode as string} />
    </>
  )
}
