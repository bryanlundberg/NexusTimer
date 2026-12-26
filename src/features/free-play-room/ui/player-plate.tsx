import type { ReactNode } from 'react'
import { styleTokens } from '@/entities/profile-style/model/style-tokens'
import type { StyledProfile } from '@/entities/profile-style/model/types'
import { NameplateBackdrop } from '@/entities/profile-style/ui/NameplateBackdrop'
import { cn } from '@/shared/lib/utils'

interface PlayerPlateProps {
  playerId: string
  styled?: StyledProfile
  className?: string
  children: ReactNode
}

export default function PlayerPlate({ playerId, styled, className, children }: PlayerPlateProps) {
  return (
    <span
      data-style-scope={styled ? '' : undefined}
      style={styled && styleTokens(styled.style.plastic, styled.style.color)}
      className={cn(
        'flex min-w-0 items-center',
        styled && 'relative isolate contain-layout text-foreground',
        className
      )}
    >
      {children}
      {styled && <NameplateBackdrop profileStyle={styled.style} seed={playerId} />}
    </span>
  )
}
