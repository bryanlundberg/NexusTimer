import { CheckGlyph } from '@/components/ui/glyph-icons'
import { cn } from '@/shared/lib/utils'

export default function SelectMark({ selected }: { selected: boolean }) {
  return (
    <span
      aria-hidden
      className={cn(
        'grid size-6 shrink-0 place-items-center border-2',
        selected ? 'border-foreground bg-foreground text-background' : 'border-foreground/50'
      )}
    >
      {selected && <CheckGlyph className="size-4" />}
    </span>
  )
}
