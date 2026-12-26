import { useEffect, useRef } from 'react'
import type { UserDocument } from '@/entities/user/model/user'
import UserCardTraits from '@/entities/user/ui/UserCardTraits'
import { replayEffect } from '@/entities/profile-style/lib/playEffect'
import type { StyledProfile } from '@/entities/profile-style/model/types'
import { ProfileCardIdentity } from '@/entities/profile-style/ui/ProfileCardIdentity'
import { ProfileCardSurface } from '@/entities/profile-style/ui/ProfileCardSurface'

type CardUser = Pick<
  UserDocument,
  '_id' | 'name' | 'username' | 'image' | 'country' | 'method' | 'mainColors' | 'wcaId' | 'goal'
>

interface CardPreviewProps {
  user: CardUser
  styled: StyledProfile
}

export function CardPreview({ user, styled }: CardPreviewProps) {
  const card = useRef<HTMLElement>(null)
  const { effect } = styled.style
  const shownEffect = useRef(effect)

  useEffect(() => {
    if (shownEffect.current === effect) return
    shownEffect.current = effect
    replayEffect(card.current, effect)
  }, [effect])

  return (
    <ProfileCardSurface
      ref={card}
      data-style-play=""
      profileStyle={styled.style}
      seed={user._id}
      image={user.image}
      className="mx-auto min-h-72 w-60 pb-6"
    >
      <ProfileCardIdentity user={user} styled={styled} />
      <UserCardTraits user={user} />
      {user.goal && (
        <p className="relative mt-3 max-w-full truncate bg-foreground/10 px-2.5 py-1 text-[13px] leading-snug font-semibold">
          {user.goal}
        </p>
      )}
    </ProfileCardSurface>
  )
}
