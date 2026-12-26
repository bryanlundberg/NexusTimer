import { type ComponentProps, useState } from 'react'
import { profilePath } from '@nexustimer/contracts'
import type { StyledProfile } from '@/entities/profile-style/model/types'
import { useUser } from '@/entities/user/model/useUser'
import { UserHoverCard } from '@/features/leaderboards-table/ui/UserHoverCard'
import { Link } from '@/shared/config/i18n/navigation'
import { cn } from '@/shared/lib/utils'

interface PlayerLinkProps extends Omit<ComponentProps<typeof Link>, 'href'> {
  playerId: string
  name: string
  styled?: StyledProfile
}

export default function PlayerLink({ playerId, name, styled, className, ...props }: PlayerLinkProps) {
  const [isAsked, setIsAsked] = useState(false)
  const { data } = useUser(isAsked ? playerId : undefined)
  const user = data ?? { _id: playerId, name, username: '', image: '' }

  return (
    <UserHoverCard user={user} styled={styled ?? null} isReady={Boolean(data)} onOpenChange={setIsAsked}>
      <Link
        {...props}
        href={profilePath(playerId)}
        target="_blank"
        onClick={(event) => event.currentTarget.blur()}
        className={cn('outline-none focus-visible:ring-2 focus-visible:ring-ring', className)}
      />
    </UserHoverCard>
  )
}
