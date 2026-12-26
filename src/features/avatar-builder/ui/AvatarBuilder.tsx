'use client'

import { useTranslations } from 'next-intl'
import { SpinnerGlyph, ShuffleGlyph } from '@/components/ui/glyph-icons'
import { Button, buttonVariants } from '@/components/ui/button'
import { Tabs, TabsContent } from '@/components/ui/tabs'
import { Link, useRouter } from '@/shared/config/i18n/navigation'
import { cn } from '@/shared/lib/utils'
import { PageHeader } from '@/shared/ui/page-header/PageHeader'
import { BUILDER_TABS, type BuilderTab } from '../model/nexiOptions'
import { useAvatarBuilder } from '../model/useAvatarBuilder'
import { useSaveAvatar } from '../model/useSaveAvatar'
import { AvatarPreview } from './AvatarPreview'
import { BuilderTabPanel } from './BuilderTabPanel'
import { BuilderTabs } from './BuilderTabs'
import { RemoveButtons } from './RemoveButtons'

const isBuilderTab = (value: string): value is BuilderTab => (BUILDER_TABS as readonly string[]).includes(value)

export function AvatarBuilder() {
  const t = useTranslations('Index.AvatarBuilder')
  const router = useRouter()
  const { recipe, tab, setTab, change, remove, randomize } = useAvatarBuilder()
  const { save, isSaving } = useSaveAvatar()

  const handleSave = async () => {
    if (await save(recipe)) router.push('/account')
  }

  return (
    <>
      <PageHeader title={t('title')} description={t('description')} className="max-lg:hidden" />

      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:gap-8">
        <aside className="sticky top-0 z-30 -mx-3 flex shrink-0 flex-col gap-2 border-b border-border/60 bg-background px-3 py-3 sm:-mx-4 sm:px-4 md:top-14 lg:top-20 lg:mx-0 lg:w-64 lg:gap-4 lg:border-0 lg:bg-transparent lg:p-0">
          <div className="flex items-center gap-3 lg:flex-col lg:items-stretch lg:gap-4">
            <AvatarPreview recipe={recipe} />
            <div className="ml-auto grid grid-cols-2 gap-2 max-lg:max-w-64 max-lg:flex-1 lg:ml-0">
              <Button
                type="button"
                variant="outline"
                className="col-span-2 gap-2 pointer-coarse:h-11"
                onClick={randomize}
              >
                <ShuffleGlyph className="size-4" />
                {t('random')}
              </Button>
              <Link
                href="/account"
                aria-disabled={isSaving}
                className={buttonVariants({
                  variant: 'ghost',
                  className: cn('pointer-coarse:h-11', isSaving && 'pointer-events-none opacity-50')
                })}
              >
                {t('cancel')}
              </Link>
              <Button onClick={handleSave} disabled={isSaving} className="gap-2 pointer-coarse:h-11">
                {isSaving && <SpinnerGlyph className="size-4 animate-spin" />}
                {t('save')}
              </Button>
            </div>
          </div>
          <RemoveButtons recipe={recipe} onRemove={remove} />
        </aside>

        <Tabs
          value={tab}
          onValueChange={(value) => isBuilderTab(value) && setTab(value)}
          className="min-w-0 flex-1 gap-4"
        >
          <BuilderTabs activeTab={tab} />
          <TabsContent value={tab}>
            <BuilderTabPanel tab={tab} recipe={recipe} onChange={change} />
          </TabsContent>
        </Tabs>
      </div>
    </>
  )
}
