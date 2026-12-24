'use client'

import { useMemo, useState } from 'react'
import { useRouter } from '@/shared/config/i18n/navigation'
import { readReturnPath } from '@/shared/lib/returnPath'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslations } from 'next-intl'
import { createResetPasswordSchema, type ResetPasswordValues } from '@/features/authentication/model/schemas'
import { useAuthSchemaMessages } from '@/features/authentication/model/use-auth-schema-messages'
import { useResetPassword } from '@/features/authentication/model/hooks/use-reset-password'
import { signInWithCredentials } from '@/features/authentication/model/sign-in-credentials'
import { useAuthEmail } from '@/features/authentication/model/use-auth-email'
import AuthFieldGroup from '@/features/authentication/ui/AuthFieldGroup'
import PasswordField from '@/features/authentication/ui/PasswordField'
import AuthFormError from '@/features/authentication/ui/AuthFormError'
import AuthSubmit from '@/features/authentication/ui/AuthSubmit'
import type { AuthFailure } from '@/features/authentication/model/auth-failure'

interface Props {
  oobCode: string
}

export default function ResetPasswordForm({ oobCode }: Props) {
  const router = useRouter()
  const t = useTranslations('Index.Auth')
  const messages = useAuthSchemaMessages()
  const schema = useMemo(() => createResetPasswordSchema(messages), [messages])

  const setEmail = useAuthEmail((state) => state.setEmail)
  const { reset, isLoading } = useResetPassword()
  const [formError, setFormError] = useState<AuthFailure | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<ResetPasswordValues>({
    resolver: zodResolver(schema),
    defaultValues: { password: '', confirmPassword: '' }
  })

  const onSubmit = async (values: ResetPasswordValues) => {
    setFormError(null)
    const result = await reset({ oobCode, password: values.password })
    if (!result.ok) {
      setFormError(result.error)
      return
    }
    const signInResult = await signInWithCredentials(result.data.email, values.password)
    if (!signInResult.ok) {
      setEmail(result.data.email)
      router.replace('/sign-in')
      return
    }
    router.replace(readReturnPath())
    router.refresh()
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <AuthFieldGroup>
        <PasswordField
          id="password"
          label={t('new-password')}
          autoComplete="new-password"
          placeholder="••••••••"
          hint={t('password-hint')}
          error={errors.password?.message}
          {...register('password')}
        />
        <PasswordField
          id="confirmPassword"
          label={t('confirm-password')}
          autoComplete="new-password"
          placeholder="••••••••"
          error={errors.confirmPassword?.message}
          {...register('confirmPassword')}
        />
      </AuthFieldGroup>

      <AuthFormError error={formError} />

      <AuthSubmit label={t('reset-password-submit')} isLoading={isLoading} />
    </form>
  )
}
