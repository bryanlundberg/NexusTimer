import type { ReactNode } from 'react'

interface PartsRowProps {
  title: string
  count: number
  note: string
  children: ReactNode
}

export function PartsRow({ title, count, note, children }: PartsRowProps) {
  return (
    <li className="grid gap-4 border-t border-border py-7 md:grid-cols-[13rem_minmax(0,1fr)] md:gap-8 md:py-8 lg:grid-cols-[16rem_minmax(0,1fr)]">
      <div>
        <h3 className="flex items-baseline gap-2.5 text-2xl font-medium tracking-[-0.02em]">
          {title} <span className="font-normal text-muted-foreground tabular-nums">{count}</span>
        </h3>
        <p className="mt-1 max-w-xs text-base leading-relaxed text-pretty text-muted-foreground">{note}</p>
      </div>
      {children}
    </li>
  )
}
