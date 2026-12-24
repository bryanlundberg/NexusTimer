'use client'

import { useRef, useState } from 'react'
import { useTranslations } from 'next-intl'
import { profilePath } from '@nexustimer/contracts'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button, buttonVariants } from '@/components/ui/button'
import { CheckGlyph, CompareGlyph } from '@/components/ui/glyph-icons'
import { friendshipOf } from '@/entities/friendship/lib/friendshipOf'
import { useFriends } from '@/entities/friendship/model/useFriends'
import type { UserDocument } from '@/entities/user/model/user'
import { useCompareUsersStore } from '@/features/compare-users/model/useCompareUsersStore'
import { FlyingAvatar } from '@/features/compare-users/ui/FlyingAvatar'
import { QuickFriendButton } from '@/features/friends/ui/QuickFriendButton'
import { resolvePresenceDisplay } from '@/features/presence/model/usePresence'
import { usePresenceInView } from '@/features/presence/model/usePresenceInView'
import { PresenceIndicator } from '@/features/presence/ui/PresenceIndicator'
import { Link } from '@/shared/config/i18n/navigation'
import { cn } from '@/shared/lib/utils'
import { useSession } from '@/shared/model/useSession'
import { CountryFlag } from '@/shared/ui/country-flag/CountryFlag'
import UserCardTraits from '@/widgets/people/ui/user-card-traits'

export default function UserCard({ user }: { user: UserDocument }) {
  const t = useTranslations('Index.PeoplePage.user-card')
  const { data: session, status } = useSession()
  const { data: friends } = useFriends()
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
    <article
      ref={ref}
      className="surface relative flex min-w-0 flex-col items-center px-3 pt-6 pb-3 text-center transition-transform duration-150 has-[a:active]:scale-[0.98]"
    >
      {startPos && <FlyingAvatar src={user.image} startPos={startPos} onComplete={() => setStartPos(null)} />}

      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-px top-px h-28 overflow-hidden [mask-image:linear-gradient(black,transparent)]"
      >
        <img src={user.image} alt="" loading="lazy" className="size-full scale-150 object-cover opacity-45 blur-2xl" />
      </div>

      <div ref={avatarRef} className="relative">
        <Avatar className="size-20 rounded-full">
          <AvatarImage className="object-cover" src={user.image} alt="" />
          <AvatarFallback className="rounded-full text-lg font-bold">
            {user.name.substring(0, 2).toUpperCase()}
          </AvatarFallback>
        </Avatar>
        {isSignedIn && presenceDisplay !== 'offline' && presenceDisplay !== 'unknown' && (
          <PresenceIndicator
            state={presenceDisplay}
            className="absolute right-0.5 bottom-0.5 rounded-full bg-background p-0.5"
            dotClassName="size-3"
          />
        )}
      </div>

      <h2 className="relative mt-3 max-w-full truncate text-base leading-tight font-semibold">{user.name}</h2>

      <p className="relative mt-1 flex max-w-full items-center gap-1.5 text-[13px] text-muted-foreground">
        {user.country && <CountryFlag code={user.country} className="shrink-0" />}
        {user.username && <span className="truncate">@{user.username}</span>}
      </p>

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
            !isAdded && 'text-foreground/70 hover:text-foreground'
          )}
        >
          {compareIcon}
        </Button>
      )}
    </article>
  )
}
