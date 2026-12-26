'use client'
import { useTranslations } from 'next-intl'
import { useUser } from '@/entities/user/model/useUser'
import { useSession } from '@/shared/model/useSession'
import { BackBar } from '@/shared/ui/back-bar/BackBar'
import CoreHeader from '@/shared/ui/core-header/ui/CoreHeader'
import { PageBody } from '@/shared/ui/page-body/PageBody'
import { StyleStudio } from '@/widgets/style-studio/ui/StyleStudio'

export default function AccountStylePage() {
  const t = useTranslations('Index')
  const { data: session } = useSession()
  const { data: user } = useUser(session?.user?.id)

  return (
    <>
      <CoreHeader
        breadcrumbs={[
          { label: t('SettingsPage.account'), href: '/account' },
          { label: t('ProfileStyle.title'), href: '/account/style' }
        ]}
      />
      <BackBar href="/account" title={t('ProfileStyle.title')} />

      <PageBody variant="hero" className="mx-auto w-full max-w-6xl px-3 pb-10 max-lg:pt-0 sm:px-4">
        {user && <StyleStudio key={user._id} user={user} />}
      </PageBody>
    </>
  )
}
