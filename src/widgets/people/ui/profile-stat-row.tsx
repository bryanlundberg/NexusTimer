import type * as React from 'react'

interface ProfileStatRowProps {
  label: string
  value: string
  icon: React.ReactNode
}

export function ProfileStatRow({ label, value, icon }: ProfileStatRowProps) {
  return (
    <div className="flex min-w-0 items-center gap-2 border-b border-border/40 py-2.5 last:border-b-0">
      <span aria-hidden className="shrink-0 text-muted-foreground">
        {icon}
      </span>
      <span className="min-w-0 flex-1 truncate text-[13px] text-muted-foreground" title={label}>
        {label}
      </span>
      <span className="shrink-0 font-display text-lg leading-tight font-semibold tabular-nums">{value}</span>
    </div>
  )
}
