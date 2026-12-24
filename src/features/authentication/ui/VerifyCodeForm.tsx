'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import type { AuthFailure } from '@/features/authentication/model/auth-failure'
import { useCountdown } from '@/features/authentication/model/hooks/use-countdown'
import { useCredentialsRegister } from '@/features/authentication/model/hooks/use-credentials-register'
import { useVerifyCode } from '@/features/authentication/model/hooks/use-verify-code'
import { RESEND_SECONDS } from '@/features/authentication/model/resend-seconds'
import type { SignUpValues } from '@/features/authentication/model/schemas'
import { useAuthEmail } from '@/features/authentication/model/use-auth-email'
import AuthFormError from '@/features/authentication/ui/AuthFormError'
import AuthSubmit from '@/features/authentication/ui/AuthSubmit'
import OtpInput from '@/features/authentication/ui/OtpInput'
import ResendButton from '@/features/authentication/ui/ResendButton'
import { useRouter } from '@/shared/config/i18n/navigation'
import { readReturnPath } from '@/shared/lib/returnPath'

const CODE_LENGTH = 6

interface Props extends SignUpValues {
  onChangeEmail: () => void
}

export default function VerifyCodeForm({ name, email, password, onChangeEmail }: Props) {
  const router = useRouter()
  const t = useTranslations('Index.Auth')
  const setEmail = useAuthEmail((state) => state.setEmail)
  const { verify, isLoading } = useVerifyCode()
  const { register: registerAgain, isLoading: isResending } = useCredentialsRegister()
  const { remaining, restart } = useCountdown(RESEND_SECONDS)
  const [code, setCode] = useState('')
  const [error, setError] = useState<AuthFailure | null>(null)
  const busy = isLoading || isResending

  const goToSignIn = () => {
    setEmail(email)
    router.replace('/sign-in')
  }

  const submit = async (value: string) => {
    if (busy || value.length !== CODE_LENGTH) return
    setError(null)
    const result = await verify({ email, password, values: { code: value } })
    if (!result.ok) {
      setError(result.error)
      if (result.error !== 'network') setCode('')
      return
    }
    if (!result.data.signedIn) {
      toast.success(t('account-ready'))
      goToSignIn()
      return
    }
    router.replace(readReturnPath())
    router.refresh()
  }

  const changeCode = (value: string) => {
    if (busy) return
    setCode(value)
    if (value.length === CODE_LENGTH && value !== code) void submit(value)
  }

  const resend = async () => {
    setError(null)
    const result = await registerAgain({ name, email, password })
    if (!result.ok) {
      setError(result.error)
      return
    }
    setCode('')
    restart()
    toast.success(t('code-resent'))
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        void submit(code)
      }}
      className="flex flex-col gap-6"
    >
      <OtpInput label={t('verification-code')} value={code} onChange={changeCode} length={CODE_LENGTH} autoFocus />

      <AuthFormError error={error}>
        {error === 'email-in-use' && (
          <button
            type="button"
            onClick={goToSignIn}
            className="inline-flex min-h-11 items-center font-semibold text-foreground underline underline-offset-4 active:opacity-70"
          >
            {t('sign-in')}
          </button>
        )}
      </AuthFormError>

      <div className="flex flex-col gap-2">
        <AuthSubmit label={t('verify-button')} isLoading={isLoading} disabled={code.length !== CODE_LENGTH} />
        <ResendButton label={t('resend-code')} remaining={remaining} disabled={busy} onClick={resend} />
        <Button
          type="button"
          size="lg"
          variant="ghost"
          onClick={onChangeEmail}
          disabled={busy}
          className="h-12 w-full text-base"
        >
          {t('change-email')}
        </Button>
      </div>
    </form>
  )
}
