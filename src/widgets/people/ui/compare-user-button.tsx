'use client'

import { useRef, useState } from 'react'
import { useTranslations } from 'next-intl'
import { CheckCircleGlyph, CompareGlyph } from '@/components/ui/glyph-icons'
import { Button } from '@/components/ui/button'
import { cn } from '@/shared/lib/utils'
import type { UserProfile } from '@/entities/user/model/user'
import { useCompareUsersStore } from '@/features/compare-users/model/useCompareUsersStore'
import { FlyingAvatar } from '@/features/compare-users/ui/FlyingAvatar'

interface CompareUserButtonProps {
  user: UserProfile
  iconOnly?: boolean
  className?: string
}

export function CompareUserButton({ user, iconOnly = false, className }: CompareUserButtonProps) {
  const t = useTranslations('Index.PeoplePage.user-card')

  const addUser = useCompareUsersStore((state) => state.addUser)
  const removeUser = useCompareUsersStore((state) => state.removeUser)
  const users = useCompareUsersStore((state) => state.users)
  const isAdded = !!users.find((u) => u._id === user._id)

  const [isFlying, setIsFlying] = useState(false)
  const [startPos, setStartPos] = useState({ x: 0, y: 0 })
  const buttonRef = useRef<HTMLButtonElement>(null)

  const handleClick = () => {
    if (isAdded) {
      removeUser(user._id)
      return
    }

    const rect = buttonRef.current?.getBoundingClientRect()
    if (rect) {
      setStartPos({ x: rect.left, y: rect.top })
      setIsFlying(true)
    }
    addUser(user)
  }

  return (
    <>
      {isFlying && <FlyingAvatar src={user.image} startPos={startPos} onComplete={() => setIsFlying(false)} />}

      <Button
        ref={buttonRef}
        variant={isAdded ? 'default' : 'outline'}
        size={iconOnly ? 'icon' : 'sm'}
        aria-pressed={isAdded}
        aria-label={t('compare-stats')}
        title={t('compare-stats')}
        className={cn(iconOnly && 'size-11 shrink-0 pointer-coarse:size-12', className)}
        onClick={handleClick}
      >
        {isAdded ? (
          <CheckCircleGlyph className="size-4 animate-in zoom-in duration-300" />
        ) : (
          <CompareGlyph className="size-4" />
        )}
        {!iconOnly && <span className="truncate">{t('compare')}</span>}
      </Button>
    </>
  )
}
