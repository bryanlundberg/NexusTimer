'use client'

import { useState } from 'react'
import dynamic from 'next/dynamic'
import { useTranslations } from 'next-intl'
import { CopyGlyph, PencilGlyph, PlusGlyph, TrashGlyph } from '@/components/ui/glyph-icons'
import { Drawer, DrawerContent, DrawerTitle } from '@/components/ui/drawer'
import { QUICK_REACTIONS } from '@/entities/chat/lib/reactions'

const EmojiPicker = dynamic(() => import('@/shared/ui/emoji-picker/EmojiPicker').then((m) => m.EmojiPicker), {
  ssr: false
})

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  canEdit: boolean
  canReact: boolean
  canCopy: boolean
  onReact: (emoji: string) => void
  onEdit: () => void
  onCopy: () => void
  onDelete: () => void
}

const ROW =
  'flex min-h-14 w-full items-center gap-4 px-5 text-left text-base transition-colors [-webkit-tap-highlight-color:transparent] active:bg-foreground/10'

export function MessageActionsSheet({
  open,
  onOpenChange,
  canEdit,
  canReact,
  canCopy,
  onReact,
  onEdit,
  onCopy,
  onDelete
}: Props) {
  const t = useTranslations('Index.ChatPage')
  const tTooltips = useTranslations('Index.tooltips')
  const [showPicker, setShowPicker] = useState(false)

  const change = (next: boolean) => {
    if (!next) setShowPicker(false)
    onOpenChange(next)
  }

  const run = (action: () => void) => () => {
    change(false)
    action()
  }

  return (
    <Drawer open={open} onOpenChange={change}>
      <DrawerContent aria-describedby={undefined}>
        <DrawerTitle className="sr-only">{t('message-actions')}</DrawerTitle>

        {showPicker ? (
          <div data-vaul-no-drag className="pb-[env(safe-area-inset-bottom)]">
            <EmojiPicker onSelect={(emoji) => run(() => onReact(emoji))()} />
          </div>
        ) : (
          <div className="pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
            {canReact && (
              <div className="flex items-center justify-between border-b border-border/60 px-3 pb-3">
                {QUICK_REACTIONS.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    aria-label={t('reaction-add', { emoji })}
                    onClick={run(() => onReact(emoji))}
                    className="flex size-12 items-center justify-center text-3xl transition-transform active:scale-90"
                  >
                    {emoji}
                  </button>
                ))}
                <button
                  type="button"
                  aria-label={t('emoji-more')}
                  onClick={() => setShowPicker(true)}
                  className="flex size-12 items-center justify-center bg-foreground/5 active:bg-foreground/15"
                >
                  <PlusGlyph className="size-5" />
                </button>
              </div>
            )}
            {canCopy && (
              <button type="button" onClick={run(onCopy)} className={ROW}>
                <CopyGlyph className="size-5" />
                {tTooltips('copy')}
              </button>
            )}
            {canEdit && (
              <button type="button" onClick={run(onEdit)} className={ROW}>
                <PencilGlyph className="size-5" />
                {t('edit')}
              </button>
            )}
            <button type="button" onClick={run(onDelete)} className={`${ROW} text-destructive`}>
              <TrashGlyph className="size-5" />
              {t('delete')}
            </button>
          </div>
        )}
      </DrawerContent>
    </Drawer>
  )
}
