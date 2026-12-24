'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import {
  CheckGlyph,
  ChevronDownGlyph,
  ClockGlyph,
  UserCheckGlyph,
  UserLockGlyph,
  UserMinusGlyph,
  UserPlusGlyph,
  UserXGlyph,
  CloseGlyph
} from '@/components/ui/glyph-icons'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import type { RelationshipStatus } from '@/entities/friendship/model/types'
import { useFriendActions } from '@/features/friends/model/useFriendActions'
import { cn } from '@/shared/lib/utils'
import { FriendActionDialog } from '@/features/friends/ui/FriendActionDialog'

const SIZE = 'gap-1.5 pointer-coarse:h-10'

interface Props {
  userId: string
  name: string
  status: RelationshipStatus
  canRequest?: boolean
  className?: string
}

export function FriendButton({ userId, name, status, canRequest = true, className }: Props) {
  const t = useTranslations('Index.FriendsPage')
  const { add, remove, unblock, pendingId } = useFriendActions()
  const [confirming, setConfirming] = useState(false)
  const busy = pendingId === userId

  if (status === 'pending_in') {
    return (
      <>
        <div className="surface surface-panel flex w-full max-w-md flex-col gap-3.5 p-3.5 text-left">
          <div className="flex items-center gap-2.5">
            <UserPlusGlyph className="size-5 shrink-0" />
            <p className="min-w-0 text-[15px] leading-snug font-medium">{t('request-received', { name })}</p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="ghost"
              className="h-11 flex-1 gap-1.5 pointer-coarse:h-12"
              disabled={busy}
              onClick={() => setConfirming(true)}
            >
              <CloseGlyph className="size-4" />
              {t('decline')}
            </Button>
            <Button
              size="sm"
              className="h-11 flex-1 gap-1.5 pointer-coarse:h-12"
              disabled={busy}
              onClick={() => add(userId)}
            >
              <CheckGlyph className="size-4" />
              {t('accept')}
            </Button>
          </div>
        </div>

        <FriendActionDialog
          friend={confirming ? { _id: userId, name } : null}
          action="decline"
          onOpenChange={setConfirming}
          onConfirm={remove}
        />
      </>
    )
  }

  if (status === 'blocked') {
    return (
      <Button size="sm" variant="ghost" className={cn(SIZE, className)} disabled={busy} onClick={() => unblock(userId)}>
        <UserXGlyph className="size-4" />
        {t('unblock')}
      </Button>
    )
  }

  if (status === 'none' && !canRequest) {
    return (
      <Button size="sm" variant="ghost" className={cn(SIZE, className)} disabled>
        <UserLockGlyph className="size-4" />
        {t('requests-closed-label')}
      </Button>
    )
  }

  if (status === 'none') {
    return (
      <Button size="sm" className={cn(SIZE, className)} disabled={busy} onClick={() => add(userId)}>
        <UserPlusGlyph className="size-4" />
        {t('add-friend')}
      </Button>
    )
  }

  const isFriend = status === 'friends'
  const action = isFriend ? 'remove-friend' : 'cancel-request'

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button size="sm" variant="outline" className={cn(SIZE, className)} disabled={busy}>
            {isFriend ? <UserCheckGlyph className="size-4" /> : <ClockGlyph className="size-4" />}
            <span className="truncate">{isFriend ? t('title') : t('request-sent')}</span>
            <ChevronDownGlyph className="size-3.5 opacity-60" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem variant="destructive" onSelect={() => setConfirming(true)}>
            {isFriend ? <UserMinusGlyph className="size-4" /> : <CloseGlyph className="size-4" />}
            {t(action)}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <FriendActionDialog
        friend={confirming ? { _id: userId, name } : null}
        action={action}
        onOpenChange={setConfirming}
        onConfirm={remove}
      />
    </>
  )
}
