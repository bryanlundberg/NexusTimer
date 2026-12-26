import { UserCell } from '@/features/leaderboards-table/ui/UserCell'
import type { UserDocument } from '@/entities/user/model/user'

const NEIGHBOURS = [
  { rank: 3, width: '46%' },
  { rank: 5, width: '34%' }
]

export function RankingPreview({ user }: { user: UserDocument }) {
  const [above, below] = NEIGHBOURS.map(({ rank, width }) => (
    <li key={rank} className="flex h-16 items-center gap-3 text-muted-foreground">
      <span className="w-7 shrink-0 text-center font-display text-xl font-semibold tabular-nums">{rank}</span>
      <span className="ml-2 size-10 shrink-0 rounded-full bg-foreground/10" />
      <span className="h-3 bg-foreground/10" style={{ width }} />
    </li>
  ))

  return (
    <ol className="divide-y divide-border/60">
      {above}
      <li className="flex h-16 items-center gap-3">
        <span className="w-7 shrink-0 text-center font-display text-xl font-semibold tabular-nums">4</span>
        <span className="min-w-0 flex-1">
          <UserCell user={{ ...user, username: user.username ?? '' }} />
        </span>
      </li>
      {below}
    </ol>
  )
}
