import type { ReactNode } from 'react'
import { sweepOnHover } from '@/entities/profile-style/lib/sweepLight'
import { styleTokens } from '@/entities/profile-style/model/style-tokens'
import type { ProfileStyle } from '@/entities/profile-style/model/types'
import { cn } from '@/shared/lib/utils'

interface StyleTileProps {
  label: string
  profileStyle: ProfileStyle
  selected: boolean
  onSelect: () => void
  children: ReactNode
  className?: string
}

export function StyleTile({ label, profileStyle, selected, onSelect, children, className }: StyleTileProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onSelect}
      className={cn(
        'group/tile flex min-w-0 cursor-pointer flex-col text-left outline-2 outline-offset-2 transition-transform duration-150 active:scale-[0.97] focus-visible:outline-ring',
        selected ? 'outline-foreground' : 'outline-transparent'
      )}
    >
      <span
        data-style-scope=""
        style={styleTokens(profileStyle.plastic, profileStyle.color)}
        onPointerEnter={sweepOnHover}
        className={cn(
          'relative isolate flex w-full items-center justify-center overflow-hidden bg-card text-foreground [--surface-cut:12px] [clip-path:polygon(0_0,100%_0,100%_calc(100%-12px),calc(100%-12px)_100%,0_100%)]',
          className
        )}
      >
        {children}
      </span>
      <span
        className={cn(
          'w-full truncate px-0.5 pt-1.5 pb-1 text-[13px] font-medium',
          selected ? 'text-foreground' : 'text-muted-foreground group-hover/tile:text-foreground'
        )}
      >
        {label}
      </span>
    </button>
  )
}
