'use client'

import { useRef, useState } from 'react'
import dynamic from 'next/dynamic'
import { useTranslations } from 'next-intl'
import {
  CopyGlyph,
  EllipsisGlyph,
  PencilGlyph,
  PlusGlyph,
  SmilePlusGlyph,
  TrashGlyph
} from '@/components/ui/glyph-icons'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { QUICK_REACTIONS } from '@/entities/chat/lib/reactions'

const EmojiPicker = dynamic(() => import('@/shared/ui/emoji-picker/EmojiPicker').then((m) => m.EmojiPicker), {
  ssr: false
})

interface Props {
  isOwn: boolean
  canEdit: boolean
  canReact: boolean
  canCopy: boolean
  onReact: (emoji: string) => void
  onEdit: () => void
  onCopy: () => void
  onDelete: () => void
}

const triggerClass =
  'flex size-8 cursor-pointer items-center justify-center rounded-full border border-border/60 bg-background/90 text-muted-foreground transition-colors hover:text-foreground data-[state=open]:text-foreground'

const PICKER_HEIGHT = 300

export function MessageActions({ isOwn, canEdit, canReact, canCopy, onReact, onEdit, onCopy, onDelete }: Props) {
  const t = useTranslations('Index.ChatPage')
  const tTooltips = useTranslations('Index.tooltips')
  const [reactOpen, setReactOpen] = useState(false)
  const [showPicker, setShowPicker] = useState(false)
  const [pickerSide, setPickerSide] = useState<'top' | 'bottom'>('bottom')
  const reactTriggerRef = useRef<HTMLButtonElement>(null)

  const align = isOwn ? 'end' : 'start'

  const openPicker = () => {
    const trigger = reactTriggerRef.current?.getBoundingClientRect()
    if (trigger) {
      const below = window.innerHeight - trigger.bottom
      setPickerSide(below < PICKER_HEIGHT && trigger.top > below ? 'top' : 'bottom')
    }
    setShowPicker(true)
  }

  const react = (emoji: string) => {
    onReact(emoji)
    setReactOpen(false)
  }

  return (
    <div className="flex items-center gap-0.5">
      {canReact && (
        <DropdownMenu
          open={reactOpen}
          onOpenChange={(next) => {
            setReactOpen(next)
            if (!next) setShowPicker(false)
          }}
        >
          <DropdownMenuTrigger ref={reactTriggerRef} aria-label={t('react')} className={triggerClass}>
            <SmilePlusGlyph className="size-4" />
          </DropdownMenuTrigger>

          <DropdownMenuContent
            align={align}
            side={showPicker ? pickerSide : undefined}
            className={showPicker ? 'w-72' : undefined}
            innerClassName={showPicker ? 'p-0' : 'p-1'}
          >
            {showPicker ? (
              <EmojiPicker onSelect={react} />
            ) : (
              <div className="flex items-center gap-0.5">
                {QUICK_REACTIONS.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    aria-label={t('reaction-add', { emoji })}
                    onClick={() => react(emoji)}
                    className="flex size-8 items-center justify-center text-xl transition-transform hover:scale-115 hover:bg-muted"
                  >
                    {emoji}
                  </button>
                ))}
                <span className="mx-0.5 h-5 w-px bg-border/60" />
                <button
                  type="button"
                  aria-label={t('emoji-more')}
                  onClick={openPicker}
                  className="flex size-8 items-center justify-center text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  <PlusGlyph className="size-4" />
                </button>
              </div>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      )}

      <DropdownMenu>
        <DropdownMenuTrigger aria-label={t('message-actions')} className={triggerClass}>
          <EllipsisGlyph className="size-4" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align={align} className="min-w-40">
          {canCopy && (
            <DropdownMenuItem onSelect={onCopy}>
              <CopyGlyph className="size-4" />
              {tTooltips('copy')}
            </DropdownMenuItem>
          )}
          {canEdit && (
            <DropdownMenuItem onSelect={onEdit}>
              <PencilGlyph className="size-4" />
              {t('edit')}
            </DropdownMenuItem>
          )}
          <DropdownMenuItem variant="destructive" onSelect={onDelete}>
            <TrashGlyph className="size-4" />
            {t('delete')}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}
