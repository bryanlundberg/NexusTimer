'use client'

import ChipGroup from '@/shared/ui/chip-group/ChipGroup'
import { LEADERBOARD_PUZZLE_OPTIONS } from '@/features/leaderboards/model/puzzle-options'
import type { LeaderboardView } from '@/features/leaderboards/model/leaderboard-view'
import { CubeCategoryIcon } from '@/shared/ui/cube-category-icon/CubeCategoryIcon'
import Segmented from '@/shared/ui/segmented/Segmented'
import LeaderboardRefreshBadge from '@/features/leaderboards/ui/LeaderboardRefreshBadge'
import { useTranslations } from 'next-intl'
import LeaderboardHeader from '@/features/leaderboards/ui/LeaderboardHeader'

interface LeaderboardHeroProps {
  value: string
  onChange: (value: string) => void
  view: LeaderboardView
  onViewChange: (view: LeaderboardView) => void
  remainingMs: number | null
}

export default function LeaderboardHero({ value, onChange, view, onViewChange, remainingMs }: LeaderboardHeroProps) {
  const t = useTranslations('Index.LeaderboardsPage')

  const items = LEADERBOARD_PUZZLE_OPTIONS.map((option) => ({
    value: option.value,
    label: (
      <>
        <span className="size-4 shrink-0">
          <CubeCategoryIcon category={option.label} />
        </span>
        {option.label} {option.mode}
      </>
    )
  }))

  const viewOptions = [
    { value: 'all' as const, label: t('view-all') },
    { value: 'persons' as const, label: t('view-persons') }
  ]

  return (
    <LeaderboardHeader scope="global" title={t('title')} description={t('description')}>
      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between md:gap-3">
        <ChipGroup value={value} onChange={onChange} options={items} label={t('table.category')} />
        <Segmented
          value={view}
          onChange={onViewChange}
          options={viewOptions}
          layoutId="leaderboard-view"
          aria-label={t('view-label')}
          className="w-full [&>button]:min-h-9 [&>button]:flex-1 [&>button]:justify-center md:w-auto md:[&>button]:flex-none"
        />
      </div>
      <LeaderboardRefreshBadge remainingMs={remainingMs} />
    </LeaderboardHeader>
  )
}
