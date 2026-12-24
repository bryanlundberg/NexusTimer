import { getTranslations } from 'next-intl/server'
import { NotFoundView } from '@/shared/ui/not-found/NotFoundView'

export default async function NotFound() {
  const t = await getTranslations('Index')

  return (
    <NotFoundView
      title={t('NotFound.title')}
      description={t('NotFound.description')}
      timer={t('Offline.back')}
      home={t('NotFound.home')}
    />
  )
}
