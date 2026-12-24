import type { ReactNode } from 'react'
import LeaderboardScope from '@/features/leaderboards/ui/LeaderboardScope'

interface LeaderboardHeaderProps {
  scope: 'global' | 'friends'
  title: string
  description: string
  children: ReactNode
}

export default function LeaderboardHeader({ scope, title, description, children }: LeaderboardHeaderProps) {
  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-2 px-3 pt-3 md:gap-4 md:pt-6">
      <div className="md:flex md:items-end md:justify-between md:gap-6">
        <div className="min-w-0 max-md:sr-only">
          <h1 className="font-display text-3xl font-bold leading-tight tracking-tight">{title}</h1>
          <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-muted-foreground">{description}</p>
        </div>
        <LeaderboardScope value={scope} />
      </div>
      {children}
    </div>
  )
}
