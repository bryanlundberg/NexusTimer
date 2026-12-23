import type { ReactNode } from 'react'
import { cn } from '@/shared/lib/utils'
import { triggerHaptic } from '@/shared/model/useHaptics'

export interface ChipOption<T extends string> {
  value: T
  label: ReactNode
}

interface ChipGroupProps<T extends string> {
  value: T
  onChange: (value: T) => void
  options: ChipOption<T>[]
  label: string
  className?: string
}

export default function ChipGroup<T extends string>({ value, onChange, options, label, className }: ChipGroupProps<T>) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cn(
        '-mx-3 flex items-center gap-1.5 overflow-x-auto px-3 scrollbar-hide md:mx-0 md:flex-wrap md:px-0',
        className
      )}
    >
      {options.map((option) => {
        const active = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => {
              triggerHaptic()
              onChange(option.value)
            }}
            className={cn(
              'flex h-10 shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap px-3 text-sm font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring active:bg-foreground/15 pointer-coarse:h-11',
              active ? 'bg-foreground text-background' : 'bg-foreground/5 hover:bg-foreground/10'
            )}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
