'use client'

import { useState } from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { toast } from 'sonner'
import { BanGlyph } from '@/components/ui/glyph-icons'
import dayjs from '@/shared/lib/dayjs'
import { cn } from '@/shared/lib/utils'
import { useLongPress } from '@/shared/model/useLongPress'
import type { ChatMessage, DeleteScope } from '@/entities/chat/model/types'
import type { MessageStatus } from '@/entities/chat/lib/message-status'
import { isBigEmoji, parseMessage } from '@/entities/chat/lib/message-content'
import { copyText } from '@/entities/chat/lib/copy-text'
import { MessageStatusIcon } from '@/entities/chat/ui/MessageStatusIcon'
import { MessageReactions } from '@/entities/chat/ui/MessageReactions'
import { SolveCard } from '@/entities/chat/ui/SolveCard'
import { MessageText } from '@/entities/chat/ui/MessageText'
import { MessageActions } from '@/features/chat/ui/MessageActions'
import { MessageActionsSheet } from '@/features/chat/ui/MessageActionsSheet'
import { MessageDeleteDialog } from '@/features/chat/ui/MessageDeleteDialog'

interface Props {
  message: ChatMessage
  isOwn: boolean
  myId?: string
  status?: MessageStatus
  onRetry?: () => void
  onReact: (emoji: string) => void
  onEdit: () => void
  onDelete: (scope: DeleteScope) => void
}

export function MessageBubble({ message, isOwn, myId, status, onRetry, onReact, onEdit, onDelete }: Props) {
  const t = useTranslations('Index.ChatPage')
  const locale = useLocale()
  const isDeleted = !!message.deletedAt
  const bigEmoji = !isDeleted && isBigEmoji(message.text)
  const nodes = isDeleted || bigEmoji ? [] : parseMessage(message.text)
  const hasCard = nodes.some((node) => node.type === 'solve')
  const soloCard = nodes.length === 1 && nodes[0].type === 'solve' ? nodes[0].data : null
  const isSettled = !message.pending && !message.failed
  const [sheet, setSheet] = useState<'unused' | 'open' | 'closed'>('unused')
  const [confirming, setConfirming] = useState(false)
  const { handlers: pressHandlers } = useLongPress({ onLongPress: () => isSettled && setSheet('open') })

  const copy = () => {
    void navigator.clipboard
      ?.writeText(copyText(message.text))
      .then(() => toast('', { description: t('copied'), duration: 1000 }))
  }

  const actions = {
    canEdit: isOwn && !isDeleted,
    canReact: !isDeleted,
    canCopy: !isDeleted,
    onReact,
    onEdit,
    onCopy: copy,
    onDelete: () => setConfirming(true)
  }

  const surface = isOwn
    ? 'border-[color-mix(in_oklab,var(--primary)_35%,var(--border))] bg-[color-mix(in_oklab,var(--primary)_14%,var(--background))]'
    : 'border-border/60 bg-muted/50'

  const meta = (
    <span className="inline-flex items-center gap-1 text-xs leading-none tabular-nums text-muted-foreground">
      {message.editedAt && !isDeleted && <span className="not-tabular-nums italic">{t('edited')}</span>}
      <time dateTime={message.createdAt}>{dayjs(message.createdAt).locale(locale).format('LT')}</time>
      {isOwn && status && <MessageStatusIcon status={status} />}
    </span>
  )

  const body = bigEmoji ? (
    <>
      <span className={cn('text-4xl leading-tight', message.pending && 'opacity-60')}>{message.text}</span>
      <span className={cn('inline-flex border px-2 py-1 transition-opacity', surface, message.pending && 'opacity-80')}>
        {meta}
      </span>
    </>
  ) : (
    <div
      className={cn(
        'flow-root max-w-full border px-2.5 pt-1.5 pb-1.5 text-[15px] wrap-anywhere transition-opacity',
        hasCard && 'w-full',
        soloCard && 'p-0',
        surface,
        message.failed && 'border-destructive',
        message.pending && 'opacity-80',
        isDeleted && 'border-dashed bg-transparent'
      )}
    >
      {isDeleted ? (
        <span className="inline-flex items-center gap-1.5 text-muted-foreground italic">
          <BanGlyph className="size-3.5 shrink-0" />
          {t('deleted-message')}
        </span>
      ) : soloCard ? (
        <SolveCard data={soloCard} className="my-0 border-0 bg-transparent" />
      ) : (
        <span className="whitespace-pre-wrap">
          <MessageText nodes={nodes} />
        </span>
      )}
      {soloCard ? (
        <span className="-mt-1 flex justify-end px-2.5 pb-1.5">{meta}</span>
      ) : (
        <span className="relative top-1 float-right ml-3 pt-1">{meta}</span>
      )}
    </div>
  )

  return (
    <div
      className={cn(
        'group/message flex min-w-0 max-w-[min(80%,40rem)] flex-col gap-1',
        hasCard && 'w-full max-w-[min(100%,20rem)]',
        isOwn ? 'items-end' : 'items-start'
      )}
    >
      <div
        className={cn('flex min-w-0 items-center gap-1', isOwn ? 'flex-row-reverse' : 'flex-row', hasCard && 'w-full')}
      >
        <div
          {...pressHandlers}
          onContextMenu={(event) => {
            if (event.nativeEvent instanceof PointerEvent && event.nativeEvent.pointerType === 'touch') {
              event.preventDefault()
            }
          }}
          className={cn(
            'flex min-w-0 flex-col gap-0.5 pointer-coarse:select-none pointer-coarse:[-webkit-touch-callout:none]',
            isOwn ? 'items-end' : 'items-start',
            hasCard && 'flex-1'
          )}
        >
          {body}
        </div>

        <div
          inert={!isSettled}
          className={cn(
            'shrink-0 opacity-0 transition-opacity group-hover/message:opacity-100 focus-within:opacity-100',
            'pointer-coarse:hidden',
            !isSettled && 'invisible'
          )}
        >
          <MessageActions isOwn={isOwn} {...actions} />
        </div>
      </div>

      {!isDeleted && <MessageReactions reactions={message.reactions} myId={myId} isOwn={isOwn} onToggle={onReact} />}

      {message.failed && (
        <button
          type="button"
          onClick={onRetry}
          className="cursor-pointer py-1 text-[13px] text-destructive hover:underline pointer-coarse:min-h-11"
        >
          {t('failed')}
        </button>
      )}

      {sheet !== 'unused' && (
        <MessageActionsSheet
          open={sheet === 'open'}
          onOpenChange={(open) => setSheet(open ? 'open' : 'closed')}
          {...actions}
        />
      )}
      <MessageDeleteDialog
        open={confirming}
        onOpenChange={setConfirming}
        canDeleteForEveryone={isOwn && !isDeleted}
        onDelete={(scope) => {
          setConfirming(false)
          onDelete(scope)
        }}
      />
    </div>
  )
}
