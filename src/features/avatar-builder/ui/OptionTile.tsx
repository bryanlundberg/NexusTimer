import type { SceneAvatarRecipe } from '@nexustimer/contracts'
import { cn } from '@/shared/lib/utils'
import { SceneAvatarImage } from './SceneAvatarImage'

interface OptionTileProps {
  label: string
  preview: SceneAvatarRecipe
  selected: boolean
  onSelect: () => void
}

export function OptionTile({ label, preview, selected, onSelect }: OptionTileProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      title={label}
      onClick={onSelect}
      className={cn(
        'flex min-w-0 flex-col items-center gap-1 border p-1.5 text-xs transition-colors active:scale-[0.97]',
        selected
          ? 'border-primary/60 bg-primary/15 text-foreground'
          : 'border-transparent text-muted-foreground hover:bg-muted/40 hover:text-foreground'
      )}
    >
      <SceneAvatarImage recipe={preview} className="aspect-square w-full max-w-28" />
      <span className="w-full truncate text-center">{label}</span>
    </button>
  )
}
