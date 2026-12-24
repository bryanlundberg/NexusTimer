'use client'

import LeaderboardTableRow from '@/features/leaderboards-table/ui/LeaderboardTableRow'
import type { LeaderboardSolve } from '@nexustimer/contracts'

interface LeaderboardTableProps {
  solves: LeaderboardSolve[]
  rankOffset?: number
  viewerId?: string
  viewerIndex: number
  viewerRowId: string
}

export default function LeaderboardTable({
  solves,
  rankOffset = 0,
  viewerId,
  viewerIndex,
  viewerRowId
}: LeaderboardTableProps) {
  return (
    <ol className="-mx-3 flex flex-col divide-y divide-border/60 sm:mx-0">
      {solves.map((solve, index) => (
        <LeaderboardTableRow
          key={solve._id}
          id={index + rankOffset === viewerIndex ? viewerRowId : undefined}
          solve={solve}
          rank={index + rankOffset + 1}
          isViewer={Boolean(viewerId) && solve.user._id === viewerId}
        />
      ))}
    </ol>
  )
}
