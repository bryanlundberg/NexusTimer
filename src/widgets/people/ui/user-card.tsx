'use client'

import { useRef, useState } from 'react'
import { useTranslations } from 'next-intl'
import { profilePath } from '@nexustimer/contracts'
import { Button, buttonVariants } from '@/components/ui/button'
import { CheckGlyph, CompareGlyph } from '@/components/ui/glyph-icons'
import { friendshipOf } from '@/entities/friendship/lib/friendshipOf'
import { useFriends } from '@/entities/friendship/model/useFriends'
import { useProfileStyle } from '@/entities/profile-style/model/useProfileStyle'
import { ProfileCardIdentity } from '@/entities/profile-style/ui/ProfileCardIdentity'
import { ProfileCardSurface } from '@/entities/profile-style/ui/ProfileCardSurface'
import type { UserDocument } from '@/entities/user/model/user'
import UserCardTraits from '@/entities/user/ui/UserCardTraits'
import { useCompareUsersStore } from '@/features/compare-users/model/useCompareUsersStore'
import { FlyingAvatar } from '@/features/compare-users/ui/FlyingAvatar'
import { QuickFriendButton } from '@/features/friends/ui/QuickFriendButton'
import { resolvePresenceDisplay } from '@/features/presence/model/usePresence'
import { usePresenceInView } from '@/features/presence/model/usePresenceInView'
import { PresenceIndicator } from '@/features/presence/ui/PresenceIndicator'
import { Link } from '@/shared/config/i18n/navigation'
import { cn } from '@/shared/lib/utils'
import { useSession } from '@/shared/model/useSession'

export default function UserCard({ user }: { user: UserDocument }) {
  const t = useTranslations('Index.PeoplePage.user-card')
  const { data: session, status } = useSession()
  const { data: friends } = useFriends()
  const styled = useProfileStyle(user._id)
  const isSignedIn = status === 'authenticated'
  const { ref, presence } = usePresenceInView(isSignedIn ? user._id : null)
  const addUser = useCompareUsersStore((state) => state.addUser)
  const removeUser = useCompareUsersStore((state) => state.removeUser)
  const isAdded = useCompareUsersStore((state) => state.users.some((u) => u._id === user._id))
  const [startPos, setStartPos] = useState<{ x: number; y: number } | null>(null)
  const avatarRef = useRef<HTMLDivElement>(null)

  const isMe = session?.user?.id === user._id
  const friendship = friends && !isMe ? friendshipOf(friends, user._id) : null
  const profile = profilePath(user._id, user.username)

  const toggleCompare = () => {
    if (isAdded) {
      removeUser(user._id)
      return
    }
    const rect = avatarRef.current?.getBoundingClientRect()
    if (rect) setStartPos({ x: rect.left, y: rect.top })
    addUser(user)
  }

  const compareIcon = isAdded ? <CheckGlyph className="size-4.5" /> : <CompareGlyph className="size-4.5" />
  const presenceDisplay = resolvePresenceDisplay(presence)

  return (
    <ProfileCardSurface
      ref={ref}
      profileStyle={styled?.style ?? null}
      seed={user._id}
      image={user.image}
      className="transition-transform duration-150 has-[a:active]:scale-[0.98]"
    >
      {startPos && <FlyingAvatar src={user.image} startPos={startPos} onComplete={() => setStartPos(null)} />}

      <ProfileCardIdentity
        user={user}
        styled={styled}
        avatarRef={avatarRef}
        badge={
          isSignedIn &&
          presenceDisplay !== 'offline' &&
          presenceDisplay !== 'unknown' && (
            <PresenceIndicator
              state={presenceDisplay}
              className="absolute right-0.5 bottom-0.5 z-20 rounded-full bg-background p-0.5"
              dotClassName="size-3"
            />
          )
        }
      />

      <UserCardTraits user={user} />

      <Link
        href={profile}
        aria-label={`${t('view-profile')}: ${user.name}`}
        className="absolute inset-0 outline-none focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:ring-inset"
      />

      <div className="relative mt-auto flex w-full pt-3.5">
        {friendship && <QuickFriendButton userId={user._id} name={user.name} status={friendship.status} />}
        {isMe && (
          <Link
            href={profile}
            className={cn(
              buttonVariants({ variant: 'outline', size: 'sm' }),
              'h-10 min-w-0 flex-1 pointer-coarse:h-11'
            )}
          >
            <span className="truncate">{t('view-profile')}</span>
          </Link>
        )}
        {!isSignedIn && (
          <Button
            variant={isAdded ? 'default' : 'outline'}
            size="sm"
            onClick={toggleCompare}
            aria-pressed={isAdded}
            className="h-10 min-w-0 flex-1 gap-1.5 pointer-coarse:h-11"
          >
            {compareIcon}
            <span className="truncate">{t('compare')}</span>
          </Button>
        )}
      </div>

      {isSignedIn && (
        <Button
          variant={isAdded ? 'default' : 'ghost'}
          size="icon"
          onClick={toggleCompare}
          aria-label={t('compare')}
          aria-pressed={isAdded}
          title={t('compare')}
          className={cn(
            'absolute top-1.5 right-1.5 size-10 pointer-coarse:size-11',
            !isAdded && 'text-foreground/70 hover:text-foreground',
            !isAdded && styled && 'bg-background/75 text-foreground'
          )}
        >
          {compareIcon}
        </Button>
      )}
    </ProfileCardSurface>
  )
}
