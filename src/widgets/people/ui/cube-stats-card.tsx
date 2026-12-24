import { motion } from 'motion/react'
import { useLocale, useTranslations } from 'next-intl'
import { TimerGlyph } from '@/components/ui/glyph-icons'
import dayjs from '@/shared/lib/dayjs'
import formatTime from '@/shared/lib/formatTime'
import { formatDurationClock } from '@/shared/lib/formatDuration'
import { CubeCategoryTile } from '@/shared/ui/cube-category-icon/CubeCategoryIcon'
import type { CubeStats } from '@/entities/user-stats/model/types'
import { CategoryCardStat } from '@/widgets/people/ui/category-card-stat'
import { RecordTimeValue } from '@/shared/ui/record-time-value/RecordTimeValue'
import { CubeSolveDistribution } from '@/widgets/people/ui/cube-solve-distribution'

export function CubeStatsCard({ cube }: { cube: CubeStats }) {
  const locale = useLocale()
  const t = useTranslations('Index.CubesPage')
  const tPeople = useTranslations('Index.PeoplePage.cubes-tab')
  const tStats = useTranslations('Index.PeoplePage.stats')
  const totalSolves = cube.counts.ok + cube.counts.plus2 + cube.counts.dnf
  const created = dayjs(cube.createdAt).locale(locale)
  const createdLabel = created.format(created.year() === dayjs().year() ? 'D MMM' : 'D MMM YYYY')

  return (
    <motion.article
      className="surface surface-panel flex min-w-0 flex-col gap-3.5 p-3.5"
      variants={{ hidden: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0 } }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
    >
      <div className="flex min-w-0 items-center gap-3">
        <CubeCategoryTile category={cube.category} className="size-11" />
        <div className="flex min-w-0 flex-1 flex-col">
          <span className="truncate text-base font-semibold" title={cube.name}>
            {cube.name}
          </span>
          <span className="truncate text-[13px] text-muted-foreground" title={`${t('created')}: ${createdLabel}`}>
            {cube.category} · {createdLabel}
          </span>
        </div>
        <span
          title={tStats('time-on-timer')}
          aria-label={tStats('time-on-timer')}
          className="flex shrink-0 items-center gap-1 self-start text-[13px] text-muted-foreground tabular-nums"
        >
          <TimerGlyph aria-hidden className="size-3.5" />
          {cube.totalTime > 0 ? formatDurationClock(cube.totalTime) : '--'}
        </span>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <CategoryCardStat label={tPeople('col-best')}>
          <RecordTimeValue size="lg" record value={cube.best ? formatTime(cube.best) : '--'} />
        </CategoryCardStat>
        <CategoryCardStat label={tPeople('col-ao5')}>
          <RecordTimeValue size="lg" value={cube.bestAo5 !== null ? formatTime(cube.bestAo5) : '--'} />
        </CategoryCardStat>
        <CategoryCardStat label={tPeople('col-solves')}>
          <span className="truncate text-xl font-bold tabular-nums">{totalSolves.toLocaleString(locale)}</span>
        </CategoryCardStat>
      </div>

      <CubeSolveDistribution counts={cube.counts} />
    </motion.article>
  )
}
