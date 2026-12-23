'use client'

import { useTranslations } from 'next-intl'
import { Button } from '@/components/ui/button'

export default function LoadError({ onRetry }: { onRetry: () => void }) {
  const t = useTranslations('Index')

  return (
    <div className="flex flex-col items-start gap-4 p-4">
      <p className="text-base">{t('FriendsPage.action-failed')}</p>
      <Button size="lg" onClick={onRetry}>
        {t('Offline.retry')}
      </Button>
    </div>
  )
}
