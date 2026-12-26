'use client'
import { useTranslations } from 'next-intl'
import { BackBar } from '@/shared/ui/back-bar/BackBar'
import CoreHeader from '@/shared/ui/core-header/ui/CoreHeader'
import { PageBody } from '@/shared/ui/page-body/PageBody'
import { AvatarBuilder } from '@/features/avatar-builder/ui/AvatarBuilder'

export default function AccountAvatarPage() {
  const t = useTranslations('Index')

  return (
    <>
      <CoreHeader
        breadcrumbs={[
          { label: t('SettingsPage.account'), href: '/account' },
          { label: t('AvatarBuilder.title'), href: '/account/avatar' }
        ]}
      />
      <BackBar href="/account" title={t('AvatarBuilder.title')} />

      <PageBody variant="hero" className="mx-auto w-full max-w-5xl px-3 pb-10 max-lg:pt-0 sm:px-4">
        <AvatarBuilder />
      </PageBody>
    </>
  )
}
