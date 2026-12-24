import { useTranslations } from 'next-intl'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import formatTime from '@/shared/lib/formatTime'
import { CubeCategoryTile } from '@/shared/ui/cube-category-icon/CubeCategoryIcon'
import { RecordTimeValue } from '@/shared/ui/record-time-value/RecordTimeValue'
import type { CategoryStats } from '@/entities/user-stats/model/types'
import { CategoryCardStat } from '@/widgets/people/ui/category-card-stat'
import { CategoryRecordDetails } from '@/widgets/people/ui/category-record-details'

interface CategoryRecordDialogProps {
  stats: CategoryStats
  formatDate: (time: number) => string
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function CategoryRecordDialog({ stats, formatDate, open, onOpenChange }: CategoryRecordDialogProps) {
  const { category, count, best, bestAo5 } = stats
  const t = useTranslations('Index')

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent showCloseButton className="@container sm:max-w-xl">
        <DialogHeader className="flex-row items-center gap-3 text-left">
          <CubeCategoryTile category={category} className="size-11" />
          <span className="flex min-w-0 flex-col gap-0.5">
            <DialogTitle>{category}</DialogTitle>
            <DialogDescription>{t('NavMain.activity-solves', { count })}</DialogDescription>
          </span>
        </DialogHeader>

        <div className="grid grid-cols-2 gap-4">
          <CategoryCardStat
            label={t('PeoplePage.solve-card.single')}
            caption={best ? [best.cubeName, formatDate(best.endTime)] : undefined}
          >
            <RecordTimeValue size="xl" record value={best ? formatTime(best.time) : '--'} />
          </CategoryCardStat>
          <CategoryCardStat
            label={t('PeoplePage.cubes-tab.col-ao5')}
            caption={bestAo5 ? [bestAo5.cubeName, formatDate(bestAo5.endTime)] : undefined}
          >
            <RecordTimeValue size="xl" value={bestAo5 ? formatTime(bestAo5.time) : '--'} />
          </CategoryCardStat>
        </div>

        <CategoryRecordDetails stats={stats} />
      </DialogContent>
    </Dialog>
  )
}
