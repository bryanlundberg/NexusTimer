import * as React from 'react'
import { motion } from 'motion/react'
import { useLocale, useTranslations } from 'next-intl'
import dayjs from '@/shared/lib/dayjs'
import formatTime from '@/shared/lib/formatTime'
import { cn } from '@/shared/lib/utils'
import { CubeCategoryIcon } from '@/shared/ui/cube-category-icon/CubeCategoryIcon'
import { RecordTimeValue } from '@/shared/ui/record-time-value/RecordTimeValue'
import type { CategoryStats } from '@/entities/user-stats/model/types'
import { CategoryRecordDialog } from '@/widgets/people/ui/category-record-dialog'

export function CategoryStatsCard({ stats }: { stats: CategoryStats }) {
  const { category, count, best, bestAo5 } = stats
  const locale = useLocale()
  const t = useTranslations('Index')
  const [isOpen, setIsOpen] = React.useState(false)
  const canOpen = Boolean(best || bestAo5)
  const formatDate = (time: number) => {
    const date = dayjs(time).locale(locale)
    return date.format(date.year() === dayjs().year() ? 'D MMM' : 'D MMM YYYY')
  }

  return (
    <>
      <motion.button
        type="button"
        disabled={!canOpen}
        aria-haspopup="dialog"
        onClick={() => setIsOpen(true)}
        className={cn(
          '-mx-2 flex min-w-0 items-center gap-3 border-b border-border/50 px-2 py-3 text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:ring-inset @xl/tab:gap-6',
          canOpen ? 'cursor-pointer hover:bg-muted/40 active:bg-muted/70' : 'cursor-default'
        )}
        variants={{ hidden: { opacity: 0, y: 6 }, show: { opacity: 1, y: 0 } }}
        transition={{ duration: 0.2, ease: 'easeOut' }}
      >
        <span className="size-7 shrink-0 text-foreground/80">
          <CubeCategoryIcon category={category} />
        </span>

        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate text-base font-semibold">{category}</span>
          <span className="truncate text-[13px] text-muted-foreground tabular-nums">
            {t('NavMain.activity-solves', { count })}
          </span>
        </span>

        <span className="flex w-20 shrink-0 flex-col items-end @xl/tab:w-32">
          <span className="text-[13px] text-muted-foreground">{t('PeoplePage.cubes-tab.col-ao5')}</span>
          <RecordTimeValue size="md" value={bestAo5 ? formatTime(bestAo5.time) : '--'} />
        </span>

        <span className="flex w-22 shrink-0 flex-col items-end @xl/tab:w-32">
          <span className="text-[13px] text-muted-foreground">{t('PeoplePage.solve-card.single')}</span>
          <RecordTimeValue size="lg" record value={best ? formatTime(best.time) : '--'} />
        </span>
      </motion.button>

      {canOpen && <CategoryRecordDialog stats={stats} formatDate={formatDate} open={isOpen} onOpenChange={setIsOpen} />}
    </>
  )
}
