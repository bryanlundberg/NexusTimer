import { useTranslations } from 'next-intl'
import type { AuthFailure } from '@/features/authentication/model/auth-failure'

interface Props {
  error: AuthFailure | null
  children?: React.ReactNode
}

export default function AuthFormError({ error, children }: Props) {
  const t = useTranslations('Index.Auth.errors')
  if (!error) return null

  return (
    <div role="alert" className="flex flex-col items-start gap-1 text-[15px] leading-snug text-destructive">
      {t(error)}
      {children}
    </div>
  )
}
