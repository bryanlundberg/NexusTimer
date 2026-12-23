'use client'

import type { CubeCategory, FriendsLeaderboardMetric } from '@nexustimer/contracts'
import { useTranslations } from 'next-intl'
import Segmented from '@/shared/ui/segmented/Segmented'
import LeaderboardHeader from '@/features/leaderboards/ui/LeaderboardHeader'
import FriendsCategoryChips from '@/features/friends-leaderboard/ui/FriendsCategoryChips'

interface FriendsLeaderboardHeroProps {
  categories: CubeCategory[]
  category: CubeCategory
  onCategoryChange: (category: CubeCategory) => void
  metric: FriendsLeaderboardMetric
  onMetricChange: (metric: FriendsLeaderboardMetric) => void
}

export default function FriendsLeaderboardHero({
  categories,
  category,
  onCategoryChange,
  metric,
  onMetricChange
}: FriendsLeaderboardHeroProps) {
  const t = useTranslations('Index.LeaderboardsPage.friends')

  const metricOptions = [
    { value: 'single' as const, label: t('single') },
    { value: 'ao5' as const, label: t('ao5') }
  ]

  return (
    <LeaderboardHeader scope="friends" title={t('title')} description={t('description')}>
      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between md:gap-3">
        {categories.length > 0 && (
          <FriendsCategoryChips
            categories={categories}
            selected={category}
            onSelect={onCategoryChange}
            label={t('categories-label')}
          />
        )}
        <Segmented
          value={metric}
          onChange={onMetricChange}
          options={metricOptions}
          layoutId="friends-leaderboard-metric"
          aria-label={t('metric-label')}
          className="w-full [&>button]:min-h-9 [&>button]:flex-1 [&>button]:justify-center md:ml-auto md:w-auto md:[&>button]:flex-none"
        />
      </div>
    </LeaderboardHeader>
  )
}
