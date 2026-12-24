import type { ComponentProps } from 'react'
import { styleTokens } from '@/entities/profile-style/model/style-tokens'
import type { StyledProfile } from '@/entities/profile-style/model/types'
import { NameplateBackdrop } from '@/entities/profile-style/ui/NameplateBackdrop'
import { StyledName } from '@/entities/profile-style/ui/StyledName'
import { StyleEmblem } from '@/entities/profile-style/ui/StyleEmblem'
import type { StudioUser } from './panel-types'
import { StudioAvatar } from './StudioAvatar'

interface StyleBannerProps extends ComponentProps<'button'> {
  user: StudioUser
  styled: StyledProfile
}

export function StyleBanner({ user, styled, ...props }: StyleBannerProps) {
  return (
    <button
      {...props}
      type="button"
      data-style-scope=""
      data-style-play=""
      style={styleTokens(styled.style.plastic, styled.style.color)}
      className="relative isolate flex h-18 w-full min-w-0 cursor-pointer items-center gap-4 pl-3 text-left text-foreground outline-none transition-transform duration-150 focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.98]"
    >
      <StudioAvatar user={user} frame={styled.style.frame} className="size-13" />
      <span className="flex min-w-0 flex-col">
        <span className="flex min-w-0 items-center gap-1.5 text-lg font-semibold">
          <StyledName variant={styled.style.name} className="truncate">
            {user.name}
          </StyledName>
          <StyleEmblem shape={styled.style.emblem} months={styled.months} className="size-5" />
        </span>
        {user.username && <span className="truncate text-[13px] text-muted-foreground">@{user.username}</span>}
      </span>
      <NameplateBackdrop profileStyle={styled.style} seed={user._id} />
    </button>
  )
}
