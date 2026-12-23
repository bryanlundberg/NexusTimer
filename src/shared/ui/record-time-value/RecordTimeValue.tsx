import { cn } from '@/shared/lib/utils'

interface RecordTimeValueProps {
  value: string
  size?: 'sm' | 'md' | 'lg' | 'xl'
  record?: boolean
}

const MAIN_CLASS = { sm: 'text-sm', md: 'text-lg', lg: 'text-xl', xl: 'text-3xl leading-tight' }
const DECIMAL_CLASS = { sm: 'text-xs', md: 'text-xs', lg: 'text-sm', xl: 'text-lg' }

export function RecordTimeValue({ value, size = 'sm', record = false }: RecordTimeValueProps) {
  const [main, decimal] = value !== '--' && value.includes('.') ? value.split('.') : [value, null]
  const mainClass = MAIN_CLASS[size]
  const decimalClass = DECIMAL_CLASS[size]

  if (value === '--') {
    return <span className={cn(mainClass, 'font-bold text-muted-foreground')}>--</span>
  }

  return (
    <span className="flex items-baseline gap-0.5">
      <span className={cn(mainClass, 'font-bold tabular-nums', record && 'text-record')}>{main}</span>
      {decimal && (
        <span className={cn(decimalClass, 'tabular-nums', record ? 'text-record/75' : 'text-muted-foreground')}>
          .{decimal}
        </span>
      )}
    </span>
  )
}
