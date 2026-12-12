import { getIntegerPart, getDecimalPart } from '@/shared/lib/formatTimeParts'
import { cn } from '@/shared/lib/utils'

export function SolvingTime({ ms, fontClassName }: { ms: number; fontClassName?: string }) {
  const main = getIntegerPart(ms)
  const decimals = getDecimalPart(ms)

  return (
    <div className={cn('flex items-baseline tabular-nums leading-none', fontClassName ?? 'font-semibold')}>
      <span className="text-5xl sm:text-7xl">{main}</span>
      {decimals && <span className="text-3xl sm:text-5xl text-muted-foreground">{decimals}</span>}
    </div>
  )
}
