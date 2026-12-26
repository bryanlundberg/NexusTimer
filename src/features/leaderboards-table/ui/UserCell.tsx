import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Link } from '@/shared/config/i18n/navigation'
import { type LeaderboardSolve, profilePath } from '@nexustimer/contracts'
import { ROW_TEXT } from '@/entities/profile-style/lib/rowText'
import { styleTokens } from '@/entities/profile-style/model/style-tokens'
import { useProfileStyle } from '@/entities/profile-style/model/useProfileStyle'
import { FramedAvatar } from '@/entities/profile-style/ui/FramedAvatar'
import { StyledName } from '@/entities/profile-style/ui/StyledName'
import { StyleEmblem } from '@/entities/profile-style/ui/StyleEmblem'
import { UserHoverCard } from '@/features/leaderboards-table/ui/UserHoverCard'
import { cn } from '@/shared/lib/utils'

interface UserCellProps {
  user: LeaderboardSolve['user']
  meta?: string
}

export function UserCell({ user, meta }: UserCellProps) {
  const styled = useProfileStyle(user)

  return (
    <UserHoverCard user={user} styled={styled}>
      <Link
        href={profilePath(user._id)}
        onClick={(e) => e.stopPropagation()}
        data-style-scope={styled ? '' : undefined}
        style={styled ? styleTokens(styled.style.plastic, styled.style.color) : undefined}
        className={cn(
          'group/user flex w-fit min-w-0 max-w-full flex-row items-center gap-3 outline-none',
          styled && 'h-12 gap-5 pl-2 text-foreground focus-visible:ring-2 focus-visible:ring-ring'
        )}
      >
        <FramedAvatar frame={styled?.style.frame ?? 'none'} seed={user._id}>
          <Avatar className="size-10 shrink-0">
            <AvatarImage className="object-cover" src={user.image} />
            <AvatarFallback className="text-xs">{user.name.slice(0, 2)}</AvatarFallback>
          </Avatar>
        </FramedAvatar>
        <span className={cn('flex min-w-0 flex-col', styled && ROW_TEXT)}>
          <span className="flex min-w-0 items-center gap-1.5 text-base font-semibold group-hover/user:underline group-focus-visible/user:underline">
            <StyledName variant={styled?.style.name ?? 'plain'} className="truncate">
              {user.name}
            </StyledName>
            {styled && <StyleEmblem shape={styled.style.emblem} months={styled.months} className="size-4.5" />}
          </span>
          {meta && (
            <span className={cn('truncate text-[13px] tabular-nums sm:hidden', !styled && 'text-muted-foreground')}>
              {meta}
            </span>
          )}
        </span>
      </Link>
    </UserHoverCard>
  )
}
