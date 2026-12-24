import type * as React from 'react'

interface ProfileStatTileProps {
  label: string
  value: string
  icon: React.ReactNode
}

export function ProfileStatTile({ label, value, icon }: ProfileStatTileProps) {
  return (
    <div className="surface surface-panel flex min-w-0 flex-col p-3.5 max-md:pr-2 max-md:pl-3">
      <span className="truncate font-display text-2xl leading-tight font-semibold tabular-nums">{value}</span>
      <span className="flex min-w-0 items-center gap-1.5 text-[13px] text-muted-foreground max-md:gap-1" title={label}>
        <span aria-hidden className="shrink-0 @max-sm/profile:hidden">
          {icon}
        </span>
        <span className="truncate">{label}</span>
      </span>
    </div>
  )
}
