import { type ReactNode, useCallback, useState } from 'react'
import type { PublicUser } from '@nexustimer/contracts'
import { useLocale } from 'next-intl'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { playEffect } from '@/entities/profile-style/lib/playEffect'
import type { StyledProfile } from '@/entities/profile-style/model/types'
import { ProfileCardIdentity } from '@/entities/profile-style/ui/ProfileCardIdentity'
import { ProfileCardSurface } from '@/entities/profile-style/ui/ProfileCardSurface'
import UserCardTraits from '@/entities/user/ui/UserCardTraits'
import { getCountryName } from '@/shared/lib/getCountryName'

interface UserHoverCardProps {
  user: PublicUser
  styled: StyledProfile | null
  isReady?: boolean
  onOpenChange?: (isOpen: boolean) => void
  children: ReactNode
}

export function UserHoverCard({ user, styled, isReady = true, onOpenChange, children }: UserHoverCardProps) {
  const locale = useLocale()
  const [isOpen, setIsOpen] = useState(false)
  const effect = styled?.style.effect ?? 'none'
  const playOnOpen = useCallback((card: HTMLElement | null) => playEffect(card, effect), [effect])
  const about = [user.country && getCountryName(user.country, locale), user.pronoun].filter(Boolean).join(', ')

  const changeOpen = (next: boolean) => {
    setIsOpen(next)
    onOpenChange?.(next)
  }

  return (
    <Tooltip delayDuration={150} open={isOpen && isReady} onOpenChange={changeOpen}>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent
        aria-label={`${user.name} @${user.username}`}
        side="right"
        sideOffset={10}
        collisionPadding={12}
        className="w-60 bg-transparent p-0 text-foreground"
      >
        <ProfileCardSurface
          ref={playOnOpen}
          inert
          data-style-play=""
          profileStyle={styled?.style ?? null}
          seed={user._id}
          image={user.image}
          className="pb-5"
        >
          <ProfileCardIdentity user={user} styled={styled} />
          {about && <p className="relative mt-0.5 max-w-full truncate text-[13px] text-muted-foreground">{about}</p>}
          <UserCardTraits user={user} />
          {user.goal && (
            <p className="relative mt-3 max-w-full truncate bg-foreground/10 px-2.5 py-1 text-[13px] leading-snug font-semibold">
              {user.goal}
            </p>
          )}
        </ProfileCardSurface>
      </TooltipContent>
    </Tooltip>
  )
}
