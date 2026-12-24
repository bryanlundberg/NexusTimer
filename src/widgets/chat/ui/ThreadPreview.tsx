'use client'

import { useLocale, useTranslations } from 'next-intl'
import { BellOffGlyph } from '@/components/ui/glyph-icons'
import { cn } from '@/shared/lib/utils'
import { CountBadge } from '@/shared/ui/count-badge/CountBadge'
import type { ChatThread } from '@/entities/chat/model/types'
import { threadTime } from '@/entities/chat/lib/chat-dates'
import { ChatAvatar } from '@/entities/chat/ui/ChatAvatar'
import { MessageStatusIcon } from '@/entities/chat/ui/MessageStatusIcon'
import { messageStatus } from '@/entities/chat/lib/message-status'
import { parseMessage, toPlainText } from '@/entities/chat/lib/message-content'
import { PresenceDot } from '@/features/presence/ui/PresenceDot'
import { resolvePresenceDisplay } from '@/features/presence/model/usePresence'
import { usePresenceInView } from '@/features/presence/model/usePresenceInView'

interface Props {
  thread: ChatThread
  myId?: string
  isTyping: boolean
}

export function ThreadPreview({ thread: { user, lastMessage, unread, receipts, muted }, myId, isTyping }: Props) {
  const t = useTranslations('Index.ChatPage')
  const locale = useLocale()
  const { ref, presence } = usePresenceInView(user._id)
  const isMine = lastMessage?.senderId === myId
  const isDeleted = !!lastMessage && lastMessage.text === ''

  return (
    <>
      <div ref={ref} className="relative shrink-0">
        <ChatAvatar peer={user} className="size-12" />
        <span className="absolute -right-0.5 -bottom-0.5 rounded-full bg-background p-px">
          <PresenceDot state={resolvePresenceDisplay(presence)} className="size-2.5" />
        </span>
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <div className="flex items-baseline justify-between gap-2">
          <span className="flex min-w-0 items-center gap-1">
            <span title={user.name} className={cn('truncate text-base', unread > 0 ? 'font-bold' : 'font-semibold')}>
              {user.name}
            </span>
            {muted && <BellOffGlyph aria-label={t('muted')} className="size-3.5 shrink-0 text-muted-foreground" />}
          </span>
          {lastMessage && (
            <time
              dateTime={lastMessage.createdAt}
              className={cn('shrink-0 text-[13px] tabular-nums', unread === 0 && 'text-muted-foreground')}
            >
              {threadTime(lastMessage.createdAt, locale)}
            </time>
          )}
        </div>
        <div className="flex items-center justify-between gap-2">
          {isTyping ? (
            <span className="truncate text-sm font-medium">{t('typing')}</span>
          ) : (
            <span className="flex min-w-0 items-center gap-1">
              {isMine && lastMessage && <MessageStatusIcon status={messageStatus(lastMessage, receipts)} />}
              <span
                className={cn(
                  'truncate text-sm',
                  isDeleted && 'italic',
                  unread > 0 && !isDeleted ? 'font-semibold text-foreground' : 'text-muted-foreground'
                )}
              >
                {isDeleted ? t('deleted-message') : lastMessage && toPlainText(parseMessage(lastMessage.text))}
              </span>
            </span>
          )}
          <CountBadge count={unread} className="ring-0" />
        </div>
      </div>
    </>
  )
}
