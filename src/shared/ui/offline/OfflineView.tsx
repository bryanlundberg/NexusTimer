'use client'

import { useEffect } from 'react'
import { useTranslations } from 'next-intl'
import { Button, buttonVariants } from '@/components/ui/button'
import { Link } from '@/shared/config/i18n/navigation'
import { cn } from '@/shared/lib/utils'
import { StatusView } from '@/shared/ui/status-view/StatusView'

const reload = () => window.location.reload()

export function OfflineView() {
  const t = useTranslations('Index.Offline')

  useEffect(() => {
    window.addEventListener('online', reload)
    return () => window.removeEventListener('online', reload)
  }, [])

  return (
    <StatusView nexi="sleep" title={t('title')} description={t('description')}>
      <Button size="lg" onClick={reload} className="h-12 w-full text-base">
        {t('retry')}
      </Button>
      <Link href="/app" className={cn(buttonVariants({ variant: 'ghost', size: 'lg' }), 'h-12 w-full text-base')}>
        {t('back')}
      </Link>
    </StatusView>
  )
}
