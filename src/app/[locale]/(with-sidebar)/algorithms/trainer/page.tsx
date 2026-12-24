import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import CoreHeader from '@/shared/ui/core-header/ui/CoreHeader'
import { PageBody } from '@/shared/ui/page-body/PageBody'
import TrainerExperience from '@/features/trainer/ui/TrainerExperience'
import { localizedPageMetadata } from '@/shared/config/i18n/pageMetadata'
import { OG_IMAGES } from '@/shared/config/seo/open-graph'

export function generateMetadata(): Promise<Metadata> {
  return localizedPageMetadata('trainer', '/algorithms/trainer', OG_IMAGES.algorithms)
}

export default async function TrainerPage() {
  const tAlgs = await getTranslations('Index.AlgorithmsPage')
  const t = await getTranslations('Index.TrainerPage')
  const tPage = await getTranslations('Metadata.pages.trainer')
  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
      <h1 className="sr-only">{tPage('title')}</h1>
      <CoreHeader breadcrumbs={[{ label: tAlgs('title'), href: '/algorithms' }, { label: t('breadcrumb') }]} />

      <PageBody variant="data" className="flex-1 flex flex-col pt-0">
        <TrainerExperience />
      </PageBody>
    </div>
  )
}
