import { cn } from '@/shared/lib/utils'

export function TimeDisplay({ value, isRecord = false }: { value: string; isRecord?: boolean }) {
  return (
    <span className={cn('font-display text-2xl font-semibold leading-none tabular-nums', isRecord && 'text-record')}>
      {value}
    </span>
  )
}
