'use client'

import { useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslations } from 'next-intl'
import type { AuthFailure } from '@/features/authentication/model/auth-failure'
import { createForgotPasswordSchema, type ForgotPasswordValues } from '@/features/authentication/model/schemas'
import { useAuthEmail } from '@/features/authentication/model/use-auth-email'
import { useAuthSchemaMessages } from '@/features/authentication/model/use-auth-schema-messages'
import { useForgotPassword } from '@/features/authentication/model/hooks/use-forgot-password'
import AuthField from '@/features/authentication/ui/AuthField'
import AuthFieldGroup from '@/features/authentication/ui/AuthFieldGroup'
import AuthFormError from '@/features/authentication/ui/AuthFormError'
import AuthSubmit from '@/features/authentication/ui/AuthSubmit'

interface Props {
  onSent: () => void
}

export default function ForgotPasswordForm({ onSent }: Props) {
  const t = useTranslations('Index.Auth')
  const messages = useAuthSchemaMessages()
  const schema = useMemo(() => createForgotPasswordSchema(messages), [messages])
  const { email, setEmail } = useAuthEmail()
  const { request, isLoading } = useForgotPassword()
  const [formError, setFormError] = useState<AuthFailure | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<ForgotPasswordValues>({ resolver: zodResolver(schema), defaultValues: { email } })

  const onSubmit = async (values: ForgotPasswordValues) => {
    setFormError(null)
    const result = await request(values)
    if (!result.ok) {
      setFormError(result.error)
      return
    }
    setEmail(values.email)
    onSent()
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <AuthFieldGroup>
        <AuthField
          id="email"
          label={t('email')}
          type="email"
          autoComplete="username"
          spellCheck={false}
          placeholder="you@example.com"
          error={errors.email?.message}
          {...register('email')}
        />
      </AuthFieldGroup>

      <AuthFormError error={formError} />

      <AuthSubmit label={t('forgot-password-submit')} isLoading={isLoading} />
    </form>
  )
}
