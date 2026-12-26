'use client'

import dynamic from 'next/dynamic'
import { useFormatter, useTranslations } from 'next-intl'
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Tabs, TabsContent } from '@/components/ui/tabs'
import { STYLE_COMBINATIONS } from '@/entities/profile-style/model/types'
import type { UserDocument } from '@/entities/user/model/user'
import { PlusOffer } from '@/features/buy-plus/ui/PlusOffer'
import { STUDIO_TABS, type StudioTab, useStyleStudio } from '@/features/profile-style-studio/model/useStyleStudio'
import { PlusActions } from '@/features/profile-style-studio/ui/PlusActions'
import { ScrambleButton } from '@/features/profile-style-studio/ui/ScrambleButton'
import { StudioActions } from '@/features/profile-style-studio/ui/StudioActions'
import { StudioPanel } from '@/features/profile-style-studio/ui/StudioPanel'
import { StudioTabs } from '@/features/profile-style-studio/ui/StudioTabs'
import { StyleBanner } from '@/features/profile-style-studio/ui/StyleBanner'
import { PageHeader } from '@/shared/ui/page-header/PageHeader'
import { useStudioSaving } from '../model/useStudioSaving'
import { StylePreview } from './StylePreview'

const PlusCelebration = dynamic(() => import('./celebration/PlusCelebration').then((mod) => mod.PlusCelebration))

const isStudioTab = (value: string): value is StudioTab => (STUDIO_TABS as readonly string[]).includes(value)

export function StyleStudio({ user }: { user: UserDocument }) {
  const t = useTranslations('Index.ProfileStyle')
  const format = useFormatter()
  const { draft, tab, setTab, setStyle, change, setMonths, scramble } = useStyleStudio(user)
  const { saveDraft, buyPlus, remove, showProfile, celebrated, stage, isSaving, canRemove, canSave, canBuy } =
    useStudioSaving(user, draft)

  const tryNote = !canSave && <p className="text-sm text-pretty text-muted-foreground">{t('try-only')}</p>
  const note = canBuy ? <PlusOffer /> : tryNote

  const tryActions = canBuy ? (
    <PlusActions stage={stage} onScramble={scramble} onBuy={buyPlus} />
  ) : (
    <ScrambleButton onScramble={scramble} className="w-full" />
  )
  const actions = canSave ? (
    <StudioActions
      canRemove={canRemove}
      isSaving={isSaving}
      onScramble={scramble}
      onSave={saveDraft}
      onRemove={remove}
    />
  ) : (
    tryActions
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
          {note}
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

        {note && <div className="lg:hidden">{note}</div>}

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
      </div>

      {celebrated && <PlusCelebration user={user} styled={celebrated} onClose={showProfile} />}
    </>
  )
}
