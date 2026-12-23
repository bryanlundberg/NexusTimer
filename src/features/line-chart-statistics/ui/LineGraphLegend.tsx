import { cn } from '@/shared/lib/utils'

type LineStyle = 'solid' | 'dashed' | 'dotted'

export interface LegendEntry {
  key: string
  label: string
  color: string
  style: LineStyle
  active: boolean
  onToggle: () => void
}

interface LineGraphLegendProps {
  entries: LegendEntry[]
}

function swatch(entry: LegendEntry) {
  if (entry.style === 'dashed') return `repeating-linear-gradient(to right, ${entry.color} 0 3px, transparent 3px 5px)`
  if (entry.style === 'dotted')
    return `repeating-linear-gradient(to right, ${entry.color} 0 1.5px, transparent 1.5px 3px)`
  return entry.color
}

export default function LineGraphLegend({ entries }: LineGraphLegendProps) {
  return (
    <div className="-mx-3 flex items-center gap-1.5 overflow-x-auto px-3 scrollbar-hide md:mx-0 md:flex-wrap md:px-0">
      {entries.map((entry) => (
        <button
          key={entry.key}
          type="button"
          aria-pressed={entry.active}
          onClick={entry.onToggle}
          className={cn(
            'flex shrink-0 cursor-pointer items-center gap-1.5 border px-2.5 py-1 text-xs active:bg-foreground/10 pointer-coarse:min-h-10 pointer-coarse:px-3.5 font-medium transition-colors',
            entry.active
              ? 'border-border/60 bg-foreground/[0.04] text-foreground hover:bg-foreground/[0.08]'
              : 'border-dashed border-border/50 text-muted-foreground hover:text-muted-foreground'
          )}
        >
          <span
            aria-hidden
            className={cn('inline-block h-[2px] w-3', !entry.active && 'opacity-40')}
            style={{ background: swatch(entry) }}
          />
          <span className="tabular-nums">{entry.label}</span>
        </button>
      ))}
    </div>
  )
}
