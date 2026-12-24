import type { ReactNode } from 'react'

interface FriendsSectionProps {
  id: string
  title: string
  count: number
  action?: ReactNode
  children: ReactNode
}

export function FriendsSection({ id, title, count, action, children }: FriendsSectionProps) {
  return (
    <section aria-labelledby={id}>
      <div className="flex min-h-11 items-center justify-between gap-3 px-4">
        <h2 id={id} className="font-display text-xl font-bold tracking-tight">
          {title} {count > 0 && <span className="text-muted-foreground tabular-nums">{count}</span>}
        </h2>
        {action}
      </div>
      {children}
    </section>
  )
}
