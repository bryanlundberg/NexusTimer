import { useTranslations } from 'next-intl'
import { cn } from '@/shared/lib/utils'

interface TrainerLastResultProps {
  name: string
  time: string
  best?: string
  isNewBest: boolean
  className?: string
}

export default function TrainerLastResult({ name, time, best, isNewBest, className }: TrainerLastResultProps) {
  const t = useTranslations('Index.TrainerPage')

  return (
    <p
      aria-live="polite"
      className={cn('flex flex-wrap items-baseline justify-center gap-x-3 text-base tabular-nums', className)}
    >
      <span className="font-semibold">
        {name} · {time}
      </span>
      {isNewBest ? (
        <span className="font-semibold text-record">{t('result.newBest')}</span>
      ) : (
        best && (
          <span className="text-muted-foreground">
            {t('stats.best')} {best}
          </span>
        )
      )}
    </p>
  )
}
