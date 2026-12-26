import type { ReactNode } from 'react'
import { NAME_ON_APP, nameTokens } from '@/entities/profile-style/model/name-tokens'
import type { StyledProfile } from '@/entities/profile-style/model/types'
import PlayerLink from '@/features/free-play-room/ui/player-link'
import { cn } from '@/shared/lib/utils'

interface PlayerPlateProps {
  player?: { id: string; name: string }
  styled?: StyledProfile
  className?: string
  children: ReactNode
}

export default function PlayerPlate({ player, styled, className, children }: PlayerPlateProps) {
  const surface = {
    'data-style-scope': styled ? '' : undefined,
    style: styled && nameTokens(styled.style),
    className: cn('flex min-w-0 items-center', styled && ['relative isolate contain-layout', NAME_ON_APP], className),
    children
  }

  return player ? (
    <PlayerLink {...surface} playerId={player.id} name={player.name} styled={styled} />
  ) : (
    <span {...surface} />
  )
}
