'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { BanGlyph, EllipsisGlyph } from '@/components/ui/glyph-icons'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { useFriendActions } from '@/features/friends/model/useFriendActions'
import { FriendActionDialog } from '@/features/friends/ui/FriendActionDialog'

interface Props {
  userId: string
  name: string
}

export function BlockUserMenu({ userId, name }: Props) {
  const t = useTranslations('Index.FriendsPage')
  const { block, pendingId } = useFriendActions()
  const [confirming, setConfirming] = useState(false)

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            size="icon"
            variant="ghost"
            className="size-10 pointer-coarse:size-11"
            aria-label={t('more-actions')}
            disabled={pendingId === userId}
          >
            <EllipsisGlyph className="size-5" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem variant="destructive" onSelect={() => setConfirming(true)}>
            <BanGlyph className="size-4" />
            {t('block')}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <FriendActionDialog
        friend={confirming ? { _id: userId, name } : null}
        action="block"
        onOpenChange={setConfirming}
        onConfirm={block}
      />
    </>
  )
}
