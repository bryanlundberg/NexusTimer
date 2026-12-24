'use client'

import { type LeaderboardSolve, profilePath } from '@nexustimer/contracts'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { styleTokens } from '@/entities/profile-style/model/style-tokens'
import { useProfileStyle } from '@/entities/profile-style/model/useProfileStyle'
import { FramedAvatar } from '@/entities/profile-style/ui/FramedAvatar'
import { StyledName } from '@/entities/profile-style/ui/StyledName'
import { StyleEmblem } from '@/entities/profile-style/ui/StyleEmblem'
import { Link } from '@/shared/config/i18n/navigation'
import { cn } from '@/shared/lib/utils'
import { PODIUM_COLOR } from '@/shared/const/podium'
import { CountryFlag } from '@/shared/ui/country-flag/CountryFlag'
import useLeaderboardRow from '@/features/leaderboards-table/model/useLeaderboardRow'
import LeaderboardPodiumDetails from '@/features/leaderboards-table/ui/LeaderboardPodiumDetails'
import LeaderboardPodiumStep from '@/features/leaderboards-table/ui/LeaderboardPodiumStep'
import { UserHoverCard } from '@/features/leaderboards-table/ui/UserHoverCard'

interface LeaderboardPodiumPlaceProps {
  id?: string
  solve: LeaderboardSolve
  place: number
}

export default function LeaderboardPodiumPlace({ id, solve, place }: LeaderboardPodiumPlaceProps) {
  const { openModal } = useLeaderboardRow(solve)
  const { user } = solve
  const styled = useProfileStyle(user._id)
  const isFirst = place === 0
  const hasReplay = Boolean(solve.replay?.moves?.length)

  return (
    <div
      id={id}
      onClick={hasReplay ? openModal : undefined}
      className={cn('flex min-w-0 flex-col items-center gap-2 text-center', hasReplay && 'cursor-pointer')}
    >
      <UserHoverCard user={user} styled={styled}>
        <Link
          href={profilePath(user._id)}
          onClick={(event) => event.stopPropagation()}
          data-style-scope={styled ? '' : undefined}
          style={styled ? styleTokens(styled.style.plastic, styled.style.color) : undefined}
          className={cn(
            'group flex w-full min-w-0 flex-col items-center px-1 pt-2 outline-none',
            styled ? 'gap-4 sm:gap-5' : 'gap-2'
          )}
        >
          <FramedAvatar frame={styled?.style.frame ?? 'none'} seed={user._id}>
            <Avatar
              className={cn(
                'shrink-0',
                !styled && 'ring-2 ring-offset-2 ring-offset-background',
                isFirst ? 'size-18 sm:size-20' : 'size-13 sm:size-16'
              )}
              style={{ ['--tw-ring-color' as string]: PODIUM_COLOR[place] }}
            >
              <AvatarImage className="object-cover" src={user.image} alt={user.name} />
              <AvatarFallback className="text-sm font-bold">{user.name.slice(0, 2).toUpperCase()}</AvatarFallback>
            </Avatar>
          </FramedAvatar>
          <span
            className={cn(
              'flex max-w-full items-center gap-1.5 text-sm font-semibold group-hover:underline group-focus-visible:underline sm:text-base',
              styled &&
                'bg-card px-1.5 py-1 text-foreground max-sm:max-w-[calc(100%+0.5rem)] sm:px-2.5 [clip-path:polygon(0_0,100%_0,100%_calc(100%-8px),calc(100%-8px)_100%,0_100%)]'
            )}
          >
            {user.country && <CountryFlag code={user.country} className="hidden shrink-0 sm:inline-block" />}
            <StyledName variant={styled?.style.name ?? 'plain'} className="truncate">
              {user.name}
            </StyledName>
            {styled && (
              <span className="hidden shrink-0 sm:flex">
                <StyleEmblem shape={styled.style.emblem} months={styled.months} className="size-4.5" />
              </span>
            )}
          </span>
        </Link>
      </UserHoverCard>
      <LeaderboardPodiumDetails solve={solve} isFirst={isFirst} />
      <LeaderboardPodiumStep solve={solve} place={place} onOpen={openModal} />
    </div>
  )
}
