'use client'

import { UserDocument } from '@/entities/user/model/user'
import { CheckCircleGlyph, CompareGlyph } from '@/components/ui/glyph-icons'
import { Button } from '@/components/ui/button'
import * as React from 'react'
import { useState, useRef } from 'react'
import { useCompareUsersStore } from '@/features/compare-users/model/useCompareUsersStore'
import { useTranslations } from 'next-intl'
import { FlyingAvatar } from '@/features/compare-users/ui/FlyingAvatar'
import { UserListRow } from '@/entities/user/ui/UserListRow'
import { usePresenceInView } from '@/features/presence/model/usePresenceInView'
import { useSession } from '@/shared/model/useSession'
import { cn } from '@/shared/lib/utils'

export default function UserCard({ user }: { user: UserDocument }) {
  const t = useTranslations('Index.PeoplePage.user-card')
  const { status } = useSession()
  const isSignedIn = status === 'authenticated'
  const { ref, presence } = usePresenceInView(isSignedIn ? user._id : null)
  const addUser = useCompareUsersStore((state) => state.addUser)
  const removeUser = useCompareUsersStore((state) => state.removeUser)
  const users = useCompareUsersStore((state) => state.users)
  const isAdded = !!users.find((u) => u._id === user._id)

  const [isFlying, setIsFlying] = useState(false)
  const [startPos, setStartPos] = useState({ x: 0, y: 0 })
  const avatarRef = useRef<HTMLDivElement>(null)

  const handleCompareClick = () => {
    if (!isAdded) {
      if (avatarRef.current) {
        const rect = avatarRef.current.getBoundingClientRect()
        setStartPos({ x: rect.left, y: rect.top })
        setIsFlying(true)
      }
      addUser(user)
    } else {
      removeUser(user._id)
    }
  }

  return (
    <>
      {isFlying && <FlyingAvatar src={user.image} startPos={startPos} onComplete={() => setIsFlying(false)} />}

      <UserListRow
        user={user}
        presence={isSignedIn ? presence : undefined}
        avatarRef={avatarRef}
        rootRef={ref}
        actions={
          <Button
            onClick={handleCompareClick}
            aria-label={t('compare')}
            title={t('compare')}
            aria-pressed={isAdded}
            variant="ghost"
            size="sm"
            className={cn(
              'h-8 gap-1.5 text-xs pointer-coarse:h-10 pointer-coarse:min-w-10',
              isAdded && 'bg-primary/15 text-foreground hover:bg-primary/20 dark:hover:bg-primary/20'
            )}
          >
            {isAdded ? (
              <CheckCircleGlyph className="size-3.5 text-primary animate-in zoom-in duration-300" />
            ) : (
              <CompareGlyph className="size-3.5" />
            )}
            <span className="hidden sm:inline">{t('compare')}</span>
          </Button>
        }
      />
    </>
  )
}
