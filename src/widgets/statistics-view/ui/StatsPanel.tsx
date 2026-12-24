import * as React from 'react'
import { cn } from '@/shared/lib/utils'

interface StatsPanelProps extends Omit<React.ComponentProps<'section'>, 'title'> {
  title: React.ReactNode
  aside?: React.ReactNode
}

export default function StatsPanel({ title, aside, className, children, ...rest }: StatsPanelProps) {
  return (
    <section className={cn('surface surface-panel flex min-w-0 flex-col p-3 @2xl:p-5', className)} {...rest}>
      <div className="mb-3 flex min-h-9 items-center justify-between gap-3">
        <h2 className="truncate text-lg font-semibold text-foreground">{title}</h2>
        {aside}
      </div>
      {children}
    </section>
  )
}
