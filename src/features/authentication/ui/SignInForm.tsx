'use client'

import { useMemo, useState } from 'react'
import { Link, useRouter } from '@/shared/config/i18n/navigation'
import { readReturnPath } from '@/shared/lib/returnPath'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslations } from 'next-intl'
import { createSignInSchema, type SignInValues } from '@/features/authentication/model/schemas'
import { useAuthSchemaMessages } from '@/features/authentication/model/use-auth-schema-messages'
import { useCredentialsLogin } from '@/features/authentication/model/hooks/use-credentials-login'
import { useAuthEmail } from '@/features/authentication/model/use-auth-email'
import AuthField from '@/features/authentication/ui/AuthField'
import AuthFieldGroup from '@/features/authentication/ui/AuthFieldGroup'
import PasswordField from '@/features/authentication/ui/PasswordField'
import AuthFormError from '@/features/authentication/ui/AuthFormError'
import AuthSubmit from '@/features/authentication/ui/AuthSubmit'
import type { AuthFailure } from '@/features/authentication/model/auth-failure'

export default function SignInForm() {
  const router = useRouter()
  const t = useTranslations('Index.Auth')
  const messages = useAuthSchemaMessages()
  const schema = useMemo(() => createSignInSchema(messages), [messages])

  const { email, setEmail } = useAuthEmail()
  const { login, isLoading } = useCredentialsLogin()
  const [formError, setFormError] = useState<AuthFailure | null>(null)

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors }
  } = useForm<SignInValues>({
    resolver: zodResolver(schema),
    defaultValues: { email, password: '' }
  })

  const onSubmit = async (values: SignInValues) => {
    setFormError(null)
    const result = await login(values)
    if (!result.ok) {
      setFormError(result.error)
      return
    }
    router.replace(readReturnPath())
    router.refresh()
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
        <PasswordField
          id="password"
          label={t('password')}
          autoComplete="current-password"
          placeholder="••••••••"
          error={errors.password?.message}
          {...register('password')}
        />
      </AuthFieldGroup>

      <Link
        href="/forgot-password"
        onClick={() => setEmail(getValues('email'))}
        className="-my-2 inline-flex min-h-11 items-center self-end text-[15px] underline-offset-4 hover:underline active:opacity-70"
      >
        {t('forgot-password')}
      </Link>

      <AuthFormError error={formError} />

      <AuthSubmit label={t('sign-in')} isLoading={isLoading} />
    </form>
  )
}
