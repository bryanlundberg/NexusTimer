'use client'

import { useMemo, useState } from 'react'
import { useTranslations } from 'next-intl'
import { Link } from '@/shared/config/i18n/navigation'
import { Button, buttonVariants } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import LoadError from '@/shared/ui/load-error/LoadError'
import SearchInput from '@/shared/ui/search-input/SearchInput'
import { matchesUser, sortByPresence } from '@/entities/friendship/lib/friendList'
import { useFriends } from '@/entities/friendship/model/useFriends'
import type { FriendUser } from '@/entities/friendship/model/types'
import { MessageLink } from '@/features/chat/ui/MessageLink'
import { useFriendActions } from '@/features/friends/model/useFriendActions'
import { FriendActionDialog, type FriendAction } from '@/features/friends/ui/FriendActionDialog'
import { usePresenceOf } from '@/features/presence/model/usePresenceOf'
import { FriendMenu } from '@/widgets/friends/ui/FriendMenu'
import { FriendRow } from '@/widgets/friends/ui/FriendRow'
import { FriendsSection } from '@/widgets/friends/ui/FriendsSection'

const SEARCH_FROM = 6

export function FriendsPanel() {
  const t = useTranslations('Index.FriendsPage')
  const tInputs = useTranslations('Index.Inputs')
  const { data, isError, mutate } = useFriends()
  const { add, remove, pendingId } = useFriendActions()
  const [query, setQuery] = useState('')
  const [confirming, setConfirming] = useState<{ user: FriendUser; action: FriendAction } | null>(null)

  const friends = data?.friends
  const presenceOf = usePresenceOf(useMemo(() => (friends ?? []).map((entry) => entry.user._id), [friends]))

  if (!data) {
    if (isError) return <LoadError onRetry={() => void mutate()} />
    return (
      <div className="flex flex-col gap-2 px-4">
        {Array.from({ length: 5 }, (_, i) => (
          <Skeleton key={i} className="h-19 w-full" />
        ))}
      </div>
    )
  }

  const canSearch = data.friends.length >= SEARCH_FROM
  const visible = sortByPresence(data.friends, presenceOf).filter(({ user }) => !canSearch || matchesUser(user, query))
  const buttonSize = 'h-10 max-sm:flex-1 pointer-coarse:h-11'

  return (
    <div className="flex flex-col gap-6">
      {data.incoming.length > 0 && (
        <FriendsSection id="friend-requests" title={t('requests')} count={data.incoming.length}>
          {data.incoming.map(({ user }) => (
            <FriendRow
              key={user._id}
              user={user}
              stackActions
              actions={
                <>
                  <Button className={buttonSize} disabled={pendingId === user._id} onClick={() => add(user._id)}>
                    {t('accept')}
                  </Button>
                  <Button
                    variant="outline"
                    className={buttonSize}
                    disabled={pendingId === user._id}
                    onClick={() => setConfirming({ user, action: 'decline' })}
                  >
                    {t('decline')}
                  </Button>
                </>
              }
            />
          ))}
        </FriendsSection>
      )}

      <FriendsSection
        id="friend-list"
        title={t('title')}
        count={data.friends.length}
        action={
          data.friends.length > 0 && (
            <Link href="/people" className={buttonVariants({ variant: 'ghost', className: 'pointer-coarse:h-11' })}>
              {t('find-cubers')}
            </Link>
          )
        }
      >
        {data.friends.length === 0 && (
          <div className="flex flex-col items-start gap-4 px-4 py-2">
            <p className="text-base">{t('empty')}</p>
            <Link href="/people" className={buttonVariants({ size: 'lg' })}>
              {t('find-cubers')}
            </Link>
          </div>
        )}

        {canSearch && (
          <div className="flex px-4 py-2">
            <SearchInput value={query} onChange={setQuery} />
          </div>
        )}
        {canSearch && visible.length === 0 && <p className="px-4 py-4 text-base">{tInputs('no-results')}</p>}

        {visible.map(({ user, since }) => (
          <FriendRow
            key={user._id}
            user={user}
            friendsSince={since}
            actions={
              <>
                <MessageLink userId={user._id} className="h-10 pointer-coarse:h-11 pointer-coarse:min-w-11" />
                <FriendMenu
                  name={user.name}
                  disabled={pendingId === user._id}
                  onRemove={() => setConfirming({ user, action: 'remove-friend' })}
                />
              </>
            }
          />
        ))}
      </FriendsSection>

      {data.outgoing.length > 0 && (
        <FriendsSection id="friend-sent" title={t('sent')} count={data.outgoing.length}>
          {data.outgoing.map(({ user }) => (
            <FriendRow
              key={user._id}
              user={user}
              stackActions
              actions={
                <Button
                  variant="outline"
                  className={buttonSize}
                  disabled={pendingId === user._id}
                  onClick={() => setConfirming({ user, action: 'cancel-request' })}
                >
                  {t('cancel-request')}
                </Button>
              }
            />
          ))}
        </FriendsSection>
      )}

      <FriendActionDialog
        friend={confirming?.user ?? null}
        action={confirming?.action ?? 'remove-friend'}
        onOpenChange={(open) => !open && setConfirming(null)}
        onConfirm={remove}
      />
    </div>
  )
}
