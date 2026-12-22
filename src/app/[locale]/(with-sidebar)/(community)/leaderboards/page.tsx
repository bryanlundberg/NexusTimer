import { Suspense } from 'react'
import LeaderboardContent from '@/widgets/leaderboards/ui/LeaderboardContent'
import LeaderboardFallback from '@/widgets/leaderboards/ui/LeaderboardFallback'

export default function LeaderboardPage() {
  return (
    <Suspense fallback={<LeaderboardFallback />}>
      <LeaderboardContent />
    </Suspense>
  )
}
