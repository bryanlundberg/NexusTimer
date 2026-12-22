'use client'

import { useTranslations } from 'next-intl'
import { ScrollArea } from '@/components/ui/scroll-area'
import LeaderboardTableSkeleton from '@/features/leaderboards-table/ui/LeaderboardTableSkeleton'
import LeaderboardHero from '@/features/leaderboards/ui/LeaderboardHero'
import { LEADERBOARD_PUZZLE_OPTIONS } from '@/features/leaderboards/model/puzzle-options'
import CoreHeader from '@/shared/ui/core-header/ui/CoreHeader'
import { PageBody } from '@/shared/ui/page-body/PageBody'

const ignore = () => {}

export default function LeaderboardFallback() {
  const tNavMain = useTranslations('Index.NavMain')

  return (
    <ScrollArea className="max-h-dvh overflow-auto">
      <CoreHeader breadcrumbs={[{ label: tNavMain('leaderboards'), href: '/leaderboards' }]} />
      <LeaderboardHero
        value={LEADERBOARD_PUZZLE_OPTIONS[0].value}
        onChange={ignore}
        view="persons"
        onViewChange={ignore}
        remainingMs={null}
      />
      <PageBody variant="data" className="mx-auto w-full max-w-4xl space-y-6 px-3">
        <LeaderboardTableSkeleton />
      </PageBody>
    </ScrollArea>
  )
}
