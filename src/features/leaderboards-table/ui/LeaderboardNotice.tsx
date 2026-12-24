import { useTranslations } from 'next-intl'
import { Button } from '@/components/ui/button'
import { buttonVariants } from '@/components/ui/button-variants'
import { Link } from '@/shared/config/i18n/navigation'

interface LeaderboardNoticeProps {
  message: string
  action?: { href: string; label: string }
  onRetry?: () => void
}

export default function LeaderboardNotice({ message, action, onRetry }: LeaderboardNoticeProps) {
  const t = useTranslations('Index.Offline')

  return (
    <div className="flex flex-col items-start gap-4 py-6">
      <p className="text-base">{message}</p>
      {action && (
        <Link href={action.href} className={buttonVariants({ size: 'lg' })}>
          {action.label}
        </Link>
      )}
      {onRetry && (
        <Button size="lg" onClick={onRetry}>
          {t('retry')}
        </Button>
      )}
    </div>
  )
}
