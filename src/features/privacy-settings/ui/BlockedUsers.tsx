'use client'

import { useLocale, useTranslations } from 'next-intl'
import { UserXGlyph } from '@/components/ui/glyph-icons'
import dayjs from '@/shared/lib/dayjs'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useBlocks } from '@/entities/block/model/useBlocks'
import { UserListRow } from '@/entities/user/ui/UserListRow'
import { useFriendActions } from '@/features/friends/model/useFriendActions'

export function BlockedUsers() {
  const t = useTranslations('Index.PrivacyPage')
  const tFriends = useTranslations('Index.FriendsPage')
  const locale = useLocale()
  const { data, isLoading } = useBlocks()
  const { unblock, pendingId } = useFriendActions()

  if (isLoading || !data) return <Skeleton className="h-16 w-full" />

  if (data.blocked.length === 0) {
    return <p className="px-4 py-6 text-center text-[15px] text-muted-foreground sm:text-sm">{t('no-blocked')}</p>
  }

  return (
    <>
      {data.blocked.map(({ user, since }) => (
        <UserListRow
          key={user._id}
          user={user}
          meta={t('blocked-since', { date: dayjs(since).locale(locale).format('D MMM YYYY') })}
          actions={
            <Button
              size="sm"
              variant="ghost"
              className="h-9 gap-1.5 text-muted-foreground pointer-coarse:h-11"
              disabled={pendingId === user._id}
              onClick={() => unblock(user._id)}
            >
              <UserXGlyph className="size-3.5" />
              {tFriends('unblock')}
            </Button>
          }
        />
      ))}
    </>
  )
}
