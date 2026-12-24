import { useTranslations } from 'next-intl'
import AlgorithmRender from '@/shared/ui/puzzle/AlgorithmRender'
import type { CaseRender } from '@/shared/lib/puzzle/caseRender'
import { cn } from '@/shared/lib/utils'
import TrainerCaseStat from '@/features/trainer/ui/TrainerCaseStat'

interface TrainerCaseSummaryProps {
  name: string
  group: string
  best?: string
  ao5?: string
  vizConfig?: CaseRender
}

export default function TrainerCaseSummary({ name, group, best, ao5, vizConfig }: TrainerCaseSummaryProps) {
  const t = useTranslations('Index.TrainerPage')

  return (
    <div className={cn('flex max-w-full items-center gap-5 sm:gap-7', !vizConfig && 'text-center')}>
      {vizConfig && (
        <div className="flex size-36 shrink-0 items-center justify-center sm:size-44 [@media(max-height:700px)]:size-28">
          <AlgorithmRender config={vizConfig} width="100%" height="100%" className="size-full" />
        </div>
      )}

      <div className={cn('flex min-w-0 flex-col gap-4', !vizConfig && 'items-center')}>
        <div className="flex min-w-0 flex-col gap-1">
          <h2 className="font-display text-2xl font-bold leading-tight tracking-tight sm:text-3xl">{name || '--'}</h2>
          {group && <span className="text-sm text-muted-foreground">{group}</span>}
        </div>
        <div className="flex gap-6">
          <TrainerCaseStat label={t('stats.best')} value={best ?? '--'} />
          <TrainerCaseStat label="ao5" value={ao5 ?? '--'} />
        </div>
      </div>
    </div>
  )
}
