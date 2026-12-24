import { useLocale, useTranslations } from 'next-intl'
import { cn } from '@/shared/lib/utils'
import { formatDurationClock } from '@/shared/lib/formatDuration'
import type { CubeStats, UserStatsSummary } from '@/entities/user-stats/model/types'
import { BookCheckGlyph, HashGlyph, TimerGlyph } from '@/components/ui/glyph-icons'
import { CubeCategoryIcon } from '@/shared/ui/cube-category-icon/CubeCategoryIcon'
import { ProfileStatRow } from '@/widgets/people/ui/profile-stat-row'
import { ProfileStatTile } from '@/widgets/people/ui/profile-stat-tile'

interface ProfileStatsPanelProps {
  stats: UserStatsSummary | null
  algorithmsLearned?: number
  layout?: 'tiles' | 'rows'
  className?: string
}

export function ProfileStatsPanel({
  stats,
  algorithmsLearned = 0,
  layout = 'tiles',
  className
}: ProfileStatsPanelProps) {
  const t = useTranslations('Index.PeoplePage.stats')
  const locale = useLocale()

  const totalSolves = stats?.totalSolves ?? 0
  const totalTime = stats?.cubes.reduce((sum, cube) => sum + cube.totalTime, 0) ?? 0
  const favorite = favoriteByTime(stats?.cubes ?? [])

  const items = [
    {
      label: t('total-solves'),
      value: totalSolves > 0 ? totalSolves.toLocaleString(locale) : '--',
      icon: <HashGlyph className="size-3.5" />
    },
    {
      label: t('time-on-timer'),
      value: totalTime > 0 ? formatDurationClock(totalTime) : '--',
      icon: <TimerGlyph className="size-3.5" />
    },
    {
      label: t('favorite'),
      value: favorite ?? '--',
      icon: <CubeCategoryIcon category={favorite ?? '3x3'} className="size-3.5" />
    },
    {
      label: t('algorithms'),
      value: algorithmsLearned > 0 ? algorithmsLearned.toLocaleString(locale) : '--',
      icon: <BookCheckGlyph className="size-3.5" />
    }
  ]

  const Item = layout === 'rows' ? ProfileStatRow : ProfileStatTile

  return (
    <section className={cn(layout === 'rows' ? 'flex flex-col' : 'grid grid-cols-2 gap-2.5', className)}>
      {items.map((item) => (
        <Item key={item.label} {...item} />
      ))}
    </section>
  )
}

function favoriteByTime(cubes: CubeStats[]): string | null {
  const timeByCategory = new Map<string, number>()
  for (const cube of cubes) {
    timeByCategory.set(cube.category, (timeByCategory.get(cube.category) ?? 0) + cube.totalTime)
  }
  let favorite: string | null = null
  let most = 0
  for (const [category, time] of timeByCategory) {
    if (time > most) {
      favorite = category
      most = time
    }
  }
  return favorite
}
