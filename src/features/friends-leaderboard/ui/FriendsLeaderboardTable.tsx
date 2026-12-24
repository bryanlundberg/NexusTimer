'use client'

import { useId } from 'react'
import { useTranslations } from 'next-intl'
import type { FriendsLeaderboardRow as Row } from '@nexustimer/contracts'
import LeaderboardViewerBar from '@/features/leaderboards-table/ui/LeaderboardViewerBar'
import FriendsLeaderboardRow from '@/features/friends-leaderboard/ui/FriendsLeaderboardRow'

export default function FriendsLeaderboardTable({ rows }: { rows: Row[] }) {
  const t = useTranslations('Index.LeaderboardsPage.friends')
  const viewerRowId = useId()
  const viewerIndex = rows.findIndex((row) => row.isSelf)

  return (
    <>
      <ol className="-mx-3 flex flex-col divide-y divide-border/60 sm:mx-0">
        {rows.map((row, index) => (
          <FriendsLeaderboardRow
            key={row.user._id}
            id={index === viewerIndex ? viewerRowId : undefined}
            row={row}
            rank={index + 1}
          />
        ))}
      </ol>
      <p className="py-4 text-[13px] text-muted-foreground">{t('source-hint')}</p>
      {viewerIndex >= 0 && (
        <LeaderboardViewerBar rank={viewerIndex + 1} time={rows[viewerIndex].time} rowId={viewerRowId} />
      )}
    </>
  )
}
