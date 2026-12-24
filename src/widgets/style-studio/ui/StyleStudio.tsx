'use client'

import { useFormatter, useTranslations } from 'next-intl'
import { toast } from 'sonner'
import { profilePath } from '@nexustimer/contracts'
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Tabs, TabsContent } from '@/components/ui/tabs'
import { STYLE_COMBINATIONS } from '@/entities/profile-style/model/types'
import { useProfileStyleStore } from '@/entities/profile-style/model/useProfileStyleStore'
import type { UserDocument } from '@/entities/user/model/user'
import { STUDIO_TABS, type StudioTab, useStyleStudio } from '@/features/profile-style-studio/model/useStyleStudio'
import { CommunityPreviewSwitch } from '@/features/profile-style-studio/ui/CommunityPreviewSwitch'
import { StudioActions } from '@/features/profile-style-studio/ui/StudioActions'
import { StudioPanel } from '@/features/profile-style-studio/ui/StudioPanel'
import { StudioTabs } from '@/features/profile-style-studio/ui/StudioTabs'
import { StyleBanner } from '@/features/profile-style-studio/ui/StyleBanner'
import { useRouter } from '@/shared/config/i18n/navigation'
import { PageHeader } from '@/shared/ui/page-header/PageHeader'
import { StylePreview } from './StylePreview'

const isStudioTab = (value: string): value is StudioTab => (STUDIO_TABS as readonly string[]).includes(value)

export function StyleStudio({ user }: { user: UserDocument }) {
  const t = useTranslations('Index.ProfileStyle')
  const format = useFormatter()
  const router = useRouter()
  const saved = useProfileStyleStore((state) => state.saved[user._id]) ?? null
  const save = useProfileStyleStore((state) => state.save)
  const remove = useProfileStyleStore((state) => state.remove)
  const { draft, tab, setTab, setStyle, change, setMonths, scramble } = useStyleStudio(saved)

  const handleSave = () => {
    save(user._id, draft)
    toast.success(t('saved'))
    router.replace(profilePath(user._id, user.username))
  }

  const handleRemove = () => {
    remove(user._id)
    toast.success(t('removed'))
  }

  const actions = (
    <StudioActions canRemove={!!saved} onScramble={scramble} onSave={handleSave} onRemove={handleRemove} />
  )

  return (
    <>
      <PageHeader
        title={t('title')}
        description={t('description', { count: format.number(STYLE_COMBINATIONS) })}
        className="max-lg:hidden"
      />

      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:gap-10">
        <aside className="sticky top-20 hidden w-88 shrink-0 flex-col gap-5 lg:flex">
          <StylePreview user={user} styled={draft} layoutId="style-studio-view" />
          {actions}
          <CommunityPreviewSwitch />
        </aside>

        <div className="sticky top-0 z-30 -mx-3 flex flex-col gap-3 border-b border-border/60 bg-background px-3 py-3 sm:-mx-4 sm:px-4 md:top-14 lg:hidden">
          <Dialog>
            <DialogTrigger asChild>
              <StyleBanner user={user} styled={draft} aria-label={t('preview')} />
            </DialogTrigger>
            <DialogContent className="px-4 pb-8 sm:max-w-md">
              <DialogTitle className="sr-only">{t('preview')}</DialogTitle>
              <StylePreview user={user} styled={draft} layoutId="style-studio-sheet-view" />
            </DialogContent>
          </Dialog>
          {actions}
        </div>

        <Tabs
          value={tab}
          onValueChange={(value) => isStudioTab(value) && setTab(value)}
          className="min-w-0 flex-1 gap-5"
        >
          <StudioTabs activeTab={tab} />
          <TabsContent value={tab}>
            <StudioPanel
              tab={tab}
              user={user}
              draft={draft}
              onChange={change}
              onPickSet={setStyle}
              onMonthsChange={setMonths}
            />
          </TabsContent>
        </Tabs>

        <CommunityPreviewSwitch className="lg:hidden" />
      </div>
    </>
  )
}
