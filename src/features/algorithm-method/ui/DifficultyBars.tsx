import { useTranslations } from 'next-intl'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { cn } from '@/shared/lib/utils'

const LEVELS = [
  { label: 'casual-enthusiast', fill: 'bg-success' },
  { label: 'dedicated-learner', fill: 'bg-warning' },
  { label: 'algorithm-master', fill: 'bg-destructive' }
] as const

export default function DifficultyBars({ difficulty }: { difficulty: number }) {
  const t = useTranslations('Index.AlgorithmsPage')
  const { label, fill } = LEVELS[difficulty - 1] ?? LEVELS[0]

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span role="img" className="flex items-center gap-1" aria-label={t(label)}>
          {LEVELS.map((level, i) => (
            <span key={level.label} className={cn('diag-bar h-1.5 w-4', i < difficulty ? fill : 'bg-muted')} />
          ))}
        </span>
      </TooltipTrigger>
      <TooltipContent side="top" sideOffset={6}>
        {t(label)}
      </TooltipContent>
    </Tooltip>
  )
}
