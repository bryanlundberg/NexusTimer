'use client'

import { useTranslations } from 'next-intl'
import { buttonVariants } from '@/components/ui/button'
import { Link } from '@/shared/config/i18n/navigation'
import { cn } from '@/shared/lib/utils'
import { useSession } from '@/shared/model/useSession'

export default function CreateAccountLink() {
  const t = useTranslations('Index.Auth')
  const { status } = useSession()

  if (status !== 'unauthenticated') return null

  return (
    <Link
      href="/sign-up"
      prefetch={false}
      className={cn(buttonVariants({ variant: 'outline', size: 'lg' }), 'h-12 w-full text-base')}
    >
      {t('create-account')}
    </Link>
  )
}
