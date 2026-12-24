'use client'

import { useMemo, useState } from 'react'
import { Link } from '@/shared/config/i18n/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslations } from 'next-intl'
import { createSignUpSchema, type SignUpValues } from '@/features/authentication/model/schemas'
import { useAuthSchemaMessages } from '@/features/authentication/model/use-auth-schema-messages'
import { useCredentialsRegister } from '@/features/authentication/model/hooks/use-credentials-register'
import { useAuthEmail } from '@/features/authentication/model/use-auth-email'
import AuthField from '@/features/authentication/ui/AuthField'
import AuthFieldGroup from '@/features/authentication/ui/AuthFieldGroup'
import PasswordField from '@/features/authentication/ui/PasswordField'
import AuthFormError from '@/features/authentication/ui/AuthFormError'
import AuthSubmit from '@/features/authentication/ui/AuthSubmit'
import type { AuthFailure } from '@/features/authentication/model/auth-failure'

interface Props {
  initialValues: SignUpValues | null
  onSuccess: (values: SignUpValues) => void
}

export default function SignUpDetailsStep({ initialValues, onSuccess }: Props) {
  const t = useTranslations('Index.Auth')
  const messages = useAuthSchemaMessages()
  const schema = useMemo(() => createSignUpSchema(messages), [messages])

  const setEmail = useAuthEmail((state) => state.setEmail)
  const { register: submitRegister, isLoading } = useCredentialsRegister()
  const [formError, setFormError] = useState<AuthFailure | null>(null)

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors }
  } = useForm<SignUpValues>({
    resolver: zodResolver(schema),
    defaultValues: initialValues ?? { name: '', email: '', password: '' }
  })

  const onSubmit = async (values: SignUpValues) => {
    setFormError(null)
    const result = await submitRegister(values)
    if (!result.ok) {
      setFormError(result.error)
      return
    }
    onSuccess(values)
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <AuthFieldGroup>
        <AuthField
          id="name"
          label={t('name')}
          placeholder={t('name-placeholder')}
          autoComplete="name"
          error={errors.name?.message}
          {...register('name')}
        />
        <AuthField
          id="email"
          label={t('email')}
          type="email"
          placeholder="you@example.com"
          autoComplete="username"
          spellCheck={false}
          error={errors.email?.message}
          {...register('email')}
        />
        <PasswordField
          id="password"
          label={t('password')}
          placeholder="••••••••"
          autoComplete="new-password"
          hint={t('password-hint')}
          error={errors.password?.message}
          {...register('password')}
        />
      </AuthFieldGroup>

      <AuthFormError error={formError}>
        {formError === 'email-in-use' && (
          <Link
            href="/sign-in"
            onClick={() => setEmail(getValues('email'))}
            className="inline-flex min-h-11 items-center font-semibold text-foreground underline underline-offset-4 active:opacity-70"
          >
            {t('sign-in')}
          </Link>
        )}
      </AuthFormError>

      <AuthSubmit label={t('create-account')} isLoading={isLoading} />
    </form>
  )
}
