import type { StyledProfile } from '@/entities/profile-style/model/types'
import { StyledName } from '@/entities/profile-style/ui/StyledName'
import { StyleEmblem } from '@/entities/profile-style/ui/StyleEmblem'

interface PlayerNameProps {
  name: string
  styled?: StyledProfile
}

export default function PlayerName({ name, styled }: PlayerNameProps) {
  return (
    <>
      <StyledName variant={styled?.style.name ?? 'plain'} className="truncate">
        {name}
      </StyledName>
      {styled && <StyleEmblem shape={styled.style.emblem} months={styled.months} className="size-4" />}
    </>
  )
}
