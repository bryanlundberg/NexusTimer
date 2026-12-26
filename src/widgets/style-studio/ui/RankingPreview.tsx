import { ROW_TEXT } from '@/entities/profile-style/lib/rowText'
import { styleTokens } from '@/entities/profile-style/model/style-tokens'
import { useProfileStyle } from '@/entities/profile-style/model/useProfileStyle'
import { RowBackdrop } from '@/entities/profile-style/ui/RowBackdrop'
import { cn } from '@/shared/lib/utils'
import { UserCell } from '@/features/leaderboards-table/ui/UserCell'
import type { UserDocument } from '@/entities/user/model/user'

const NEIGHBOURS = [
  { rank: 3, width: '46%' },
  { rank: 5, width: '34%' }
]

export function RankingPreview({ user }: { user: UserDocument }) {
  const styled = useProfileStyle(user)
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
      <li
        data-style-scope={styled ? '' : undefined}
        style={styled ? styleTokens(styled.style.plastic, styled.style.color) : undefined}
        className={cn('flex h-16 items-center gap-3', styled && 'relative isolate text-foreground')}
      >
        {styled && <RowBackdrop profileStyle={styled.style} seed={user._id} wide className="inset-x-0 inset-y-1" />}
        <span className="w-7 shrink-0 text-center font-display text-xl font-semibold tabular-nums">
          <span className={cn(styled && ROW_TEXT)}>4</span>
        </span>
        <span className="min-w-0 flex-1">
          <UserCell user={{ ...user, username: user.username ?? '' }} />
        </span>
      </li>
      {below}
    </ol>
  )
}
