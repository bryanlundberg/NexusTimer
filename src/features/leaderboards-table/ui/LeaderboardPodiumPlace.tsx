'use client'

import { type LeaderboardSolve, profilePath } from '@nexustimer/contracts'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Link } from '@/shared/config/i18n/navigation'
import { cn } from '@/shared/lib/utils'
import { PODIUM_COLOR } from '@/shared/const/podium'
import { CountryFlag } from '@/shared/ui/country-flag/CountryFlag'
import useLeaderboardRow from '@/features/leaderboards-table/model/useLeaderboardRow'
import LeaderboardPodiumDetails from '@/features/leaderboards-table/ui/LeaderboardPodiumDetails'
import LeaderboardPodiumStep from '@/features/leaderboards-table/ui/LeaderboardPodiumStep'

interface LeaderboardPodiumPlaceProps {
  id?: string
  solve: LeaderboardSolve
  place: number
}

export default function LeaderboardPodiumPlace({ id, solve, place }: LeaderboardPodiumPlaceProps) {
  const { openModal } = useLeaderboardRow(solve)
  const { user } = solve
  const isFirst = place === 0
  const hasReplay = Boolean(solve.replay?.moves?.length)

  return (
    <div
      id={id}
      onClick={hasReplay ? openModal : undefined}
      className={cn('flex min-w-0 flex-col items-center gap-2 text-center', hasReplay && 'cursor-pointer')}
    >
      <Link
        href={profilePath(user._id)}
        onClick={(event) => event.stopPropagation()}
        className="group flex w-full min-w-0 flex-col items-center gap-2 px-1 pt-2 outline-none"
      >
        <Avatar
          className={cn(
            'shrink-0 ring-2 ring-offset-2 ring-offset-background',
            isFirst ? 'size-18 sm:size-20' : 'size-13 sm:size-16'
          )}
          style={{ ['--tw-ring-color' as string]: PODIUM_COLOR[place] }}
        >
          <AvatarImage className="object-cover" src={user.image} alt={user.name} />
          <AvatarFallback className="text-sm font-bold">{user.name.slice(0, 2).toUpperCase()}</AvatarFallback>
        </Avatar>
        <span className="flex max-w-full items-center gap-1.5 text-sm font-semibold group-hover:underline group-focus-visible:underline sm:text-base">
          {user.country && <CountryFlag code={user.country} className="hidden shrink-0 sm:inline-block" />}
          <span className="truncate">{user.name}</span>
        </span>
      </Link>
      <LeaderboardPodiumDetails solve={solve} isFirst={isFirst} />
      <LeaderboardPodiumStep solve={solve} place={place} onOpen={openModal} />
    </div>
  )
}
