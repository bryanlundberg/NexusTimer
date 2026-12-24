import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { BackBar } from '@/shared/ui/back-bar/BackBar'
import CoreHeader from '@/shared/ui/core-header/ui/CoreHeader'
import { PageBody } from '@/shared/ui/page-body/PageBody'
import { ScrollArea } from '@/components/ui/scroll-area'
import TrainerHistoryView from '@/features/trainer/ui/TrainerHistoryView'

export const metadata: Metadata = {
  alternates: {
    canonical: '/algorithms/trainer/history'
  },
  robots: {
    index: false,
    follow: true
  }
}

export default async function TrainerHistoryPage() {
  const tTrainer = await getTranslations('Index.TrainerPage')
  const t = await getTranslations('Index.TrainerHistoryPage')
  return (
    <ScrollArea className="max-h-dvh overflow-auto" overscrollStretch>
      <CoreHeader
        breadcrumbs={[{ label: tTrainer('breadcrumb'), href: '/algorithms/trainer' }, { label: t('breadcrumb') }]}
      />
      <BackBar href="/algorithms/trainer" title={t('breadcrumb')} />

      <PageBody variant="data">
        <TrainerHistoryView />
      </PageBody>
    </ScrollArea>
  )
}
