import type * as React from 'react'

interface CategoryCardStatProps {
  label: string
  children: React.ReactNode
  caption?: (string | null | undefined)[]
}

export function CategoryCardStat({ label, children, caption }: CategoryCardStatProps) {
  const lines = caption?.filter(Boolean) ?? []

  return (
    <span className="flex min-w-0 flex-col">
      <span title={label} className="truncate text-[13px] text-muted-foreground">
        {label}
      </span>
      {children}
      {lines.map((line, i) => (
        <span
          key={i}
          className="truncate text-[13px] leading-snug text-muted-foreground tabular-nums"
          title={line ?? undefined}
        >
          {line}
        </span>
      ))}
    </span>
  )
}
