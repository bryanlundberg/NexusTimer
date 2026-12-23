'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { CheckGlyph, ClockGlyph, UserPlusGlyph } from '@/components/ui/glyph-icons'
import { Button } from '@/components/ui/button'
import type { Friendship } from '@/entities/friendship/lib/friendshipOf'
import { MessageLink } from '@/features/chat/ui/MessageLink'
import { useFriendActions } from '@/features/friends/model/useFriendActions'
import { FriendActionDialog } from '@/features/friends/ui/FriendActionDialog'

interface QuickFriendButtonProps {
  userId: string
  name: string
  status: Friendship['status']
}

const SIZE = 'h-10 min-w-0 flex-1 gap-1.5 pointer-coarse:h-11 [&>span]:truncate'

export function QuickFriendButton({ userId, name, status }: QuickFriendButtonProps) {
  const t = useTranslations('Index.FriendsPage')
  const { add, remove, pendingId } = useFriendActions()
  const [confirming, setConfirming] = useState(false)
  const busy = pendingId === userId

  if (status === 'friends') return <MessageLink userId={userId} showLabel className={SIZE} />

  if (status === 'pending_out') {
    return (
      <>
        <Button
          size="sm"
          variant="ghost"
          className={`${SIZE} px-1 text-[13px] tracking-tight text-muted-foreground`}
          disabled={busy}
          title={t('cancel-request')}
          onClick={() => setConfirming(true)}
        >
          <ClockGlyph className="size-4" />
          <span>{t('request-sent')}</span>
        </Button>
        <FriendActionDialog
          friend={confirming ? { _id: userId, name } : null}
          action="cancel-request"
          onOpenChange={setConfirming}
          onConfirm={remove}
        />
      </>
    )
  }

  const isIncoming = status === 'pending_in'

  return (
    <Button
      size="sm"
      variant={isIncoming ? 'default' : 'outline'}
      className={SIZE}
      disabled={busy}
      onClick={() => add(userId)}
    >
      {isIncoming ? <CheckGlyph className="size-4" /> : <UserPlusGlyph className="size-4" />}
      <span>{t(isIncoming ? 'accept' : 'add-friend')}</span>
    </Button>
  )
}
