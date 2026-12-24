import type { ReactNode, Ref } from 'react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { CountryFlag } from '@/shared/ui/country-flag/CountryFlag'
import { cn } from '@/shared/lib/utils'
import type { StyledProfile } from '../model/types'
import { FramedAvatar } from './FramedAvatar'
import { StyledName } from './StyledName'
import { StyleEmblem } from './StyleEmblem'

interface ProfileCardIdentityProps {
  user: { _id: string; name: string; username?: string | null; image?: string; country?: string }
  styled: StyledProfile | null
  avatarRef?: Ref<HTMLDivElement>
  badge?: ReactNode
}

export function ProfileCardIdentity({ user, styled, avatarRef, badge }: ProfileCardIdentityProps) {
  const frame = styled?.style.frame ?? 'none'

  return (
    <>
      <div ref={avatarRef} className="relative">
        <FramedAvatar frame={frame} seed={user._id}>
          <Avatar className="size-20 rounded-full">
            <AvatarImage className="object-cover" src={user.image} alt="" />
            <AvatarFallback className="rounded-full text-lg font-bold">
              {user.name.substring(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
        </FramedAvatar>
        {badge}
      </div>

      <h2
        className={cn(
          'relative flex max-w-full items-center gap-1.5 text-base leading-tight font-semibold',
          frame === 'none' ? 'mt-3' : 'mt-6'
        )}
      >
        <StyledName variant={styled?.style.name ?? 'plain'} className="truncate">
          {user.name}
        </StyledName>
        {styled && <StyleEmblem shape={styled.style.emblem} months={styled.months} className="size-4.5" />}
      </h2>

      <p className="relative mt-1 flex max-w-full items-center gap-1.5 text-[13px] text-muted-foreground">
        {user.country && <CountryFlag code={user.country} className="shrink-0" />}
        {user.username && <span className="truncate">@{user.username}</span>}
      </p>
    </>
  )
}
