import { motion } from 'motion/react'
import { TrophyGlyph } from '@/components/ui/glyph-icons'
import { cn } from '@/shared/lib/utils'

interface TimerStatTileProps {
  label: string
  value: string
  testId: string
  side: 'left' | 'right'
  isRecord?: boolean
}

export default function TimerStatTile({ label, value, testId, side, isRecord = false }: TimerStatTileProps) {
  const isEmpty = value === '--'

  return (
    <motion.div
      data-side={side}
      variants={{
        hidden: { x: side === 'left' ? -20 : 20, opacity: 0 },
        visible: { x: 0, opacity: 1, transition: { duration: 0.2 } }
      }}
      className={cn(
        'transition-colors max-md:flex max-md:items-baseline max-md:justify-between max-md:gap-2 max-md:leading-4 md:flex md:flex-col md:justify-center md:text-left',
        'max-md:text-[length:calc(0.75rem*var(--widget-scale,1))] md:min-w-[calc(6rem*var(--widget-scale,1))] md:gap-[calc(0.25rem*var(--widget-scale,1))] md:px-[calc(0.75rem*var(--widget-scale,1))] md:py-[calc(0.5rem*var(--widget-scale,1))]',
        'stat-notch',
        isRecord ? 'text-record md:bg-record/15' : 'md:bg-muted dark:md:bg-muted/50'
      )}
    >
      <span
        className={cn(
          'md:flex md:items-center md:gap-1 md:text-[length:calc(11px*var(--widget-scale,1))] md:font-medium md:leading-none',
          !isRecord && 'text-muted-foreground'
        )}
      >
        {label}
        {isRecord && <TrophyGlyph aria-hidden className="hidden size-2.5 text-record md:inline" />}
      </span>
      <motion.span
        key={value}
        data-testid={testId}
        initial={{ opacity: 0, y: 3 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.18 }}
        className={cn(
          'inline-block font-display font-semibold tabular-nums max-md:text-[length:calc(0.875rem*var(--widget-scale,1))] max-md:leading-4 md:text-[length:calc(1.125rem*var(--widget-scale,1))] md:leading-none',
          isEmpty ? 'text-muted-foreground/60' : !isRecord && 'text-foreground'
        )}
      >
        {value}
      </motion.span>
    </motion.div>
  )
}
