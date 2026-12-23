import { FREE_PLAY_EVENTS } from '@nexustimer/contracts'
import { cn } from '@/shared/lib/utils'
import { CubeCategoryIcon } from '@/shared/ui/cube-category-icon/CubeCategoryIcon'

interface EventPickerProps {
  value: string
  onChange: (event: string) => void
  labelledBy: string
}

export default function EventPicker({ value, onChange, labelledBy }: EventPickerProps) {
  return (
    <div role="radiogroup" aria-labelledby={labelledBy} className="grid grid-cols-5 gap-1.5 sm:grid-cols-7">
      {FREE_PLAY_EVENTS.map((event) => (
        <label
          key={event}
          className={cn(
            'flex h-16 min-w-0 cursor-pointer flex-col items-center justify-center gap-1.5 bg-muted/50 transition-colors [-webkit-tap-highlight-color:transparent] hover:bg-muted active:opacity-70 has-focus-visible:ring-2 has-focus-visible:ring-ring/60',
            value === event && 'bg-primary/20 ring-2 ring-primary ring-inset hover:bg-primary/20'
          )}
        >
          <input
            type="radio"
            name="room-event"
            value={event}
            checked={value === event}
            onChange={() => onChange(event)}
            className="sr-only"
          />
          <span aria-hidden className="size-6">
            <CubeCategoryIcon category={event} />
          </span>
          <span className="max-w-full truncate px-0.5 text-xs font-medium">{event}</span>
        </label>
      ))}
    </div>
  )
}
