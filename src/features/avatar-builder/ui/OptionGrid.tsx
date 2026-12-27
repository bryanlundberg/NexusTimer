import { useDeferredValue } from 'react'
import type { SceneAvatarRecipe } from '@nexustimer/contracts'
import { cn } from '@/shared/lib/utils'
import { withOption } from '../model/withOption'
import { OptionTile } from './OptionTile'

export interface GridOption {
  value: string
  label: string
}

interface OptionGridProps<K extends keyof SceneAvatarRecipe> {
  slot: K
  recipe: SceneAvatarRecipe
  options: readonly GridOption[]
  onChange: (slot: K, value: SceneAvatarRecipe[K]) => void
}

export function OptionGrid<K extends keyof SceneAvatarRecipe>({ slot, recipe, options, onChange }: OptionGridProps<K>) {
  const deferred = useDeferredValue(recipe)

  return (
    <div
      className={cn('grid gap-1.5 sm:grid-cols-4 xl:grid-cols-6', options.length === 4 ? 'grid-cols-2' : 'grid-cols-3')}
    >
      {options.map(({ value, label }) => (
        <OptionTile
          key={value}
          label={label}
          preview={withOption(deferred, slot, value as SceneAvatarRecipe[K])}
          selected={recipe[slot] === value}
          onSelect={() => onChange(slot, value as SceneAvatarRecipe[K])}
        />
      ))}
    </div>
  )
}
