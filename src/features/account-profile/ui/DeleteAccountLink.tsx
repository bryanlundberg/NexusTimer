import { useTranslations } from 'next-intl'
import { Link } from '@/shared/config/i18n/navigation'

export function DeleteAccountLink() {
  const t = useTranslations('Index.AccountPage')

  return (
    <Link
      href="/account-deletion"
      className="flex min-h-12 items-center px-4 text-[15px] text-destructive transition-colors hover:underline active:bg-muted/50"
    >
      {t('delete-account')}
    </Link>
  )
}
