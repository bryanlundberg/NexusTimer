import type { ReactNode } from 'react'
import type { LeaderboardSolve } from '@nexustimer/contracts'
import { ROW_TEXT } from '@/entities/profile-style/lib/rowText'
import { styleTokens } from '@/entities/profile-style/model/style-tokens'
import { useProfileStyle } from '@/entities/profile-style/model/useProfileStyle'
import { RowBackdrop } from '@/entities/profile-style/ui/RowBackdrop'
import formatTime from '@/shared/lib/formatTime'
import { cn } from '@/shared/lib/utils'
import { PODIUM_TEXT } from '@/shared/const/podium'
import { TimeDisplay } from '@/features/leaderboards-table/ui/TimeDisplay'
import { UserCell } from '@/features/leaderboards-table/ui/UserCell'

export interface LeaderboardRowCell {
  value: string
  unit?: string
  wide?: boolean
}

interface LeaderboardRowProps {
  id?: string
  rank: number
  user: LeaderboardSolve['user']
  time: number
  meta: string
  cells: LeaderboardRowCell[]
  isViewer: boolean
  marker?: ReactNode
  action?: ReactNode
  onOpen?: () => void
}

export default function LeaderboardRow({
  id,
  rank,
  user,
  time,
  meta,
  cells,
  isViewer,
  marker,
  action,
  onOpen
}: LeaderboardRowProps) {
  const styled = useProfileStyle(user)

  return (
    <li
      id={id}
      onClick={onOpen}
      data-style-scope={styled ? '' : undefined}
      style={styled ? styleTokens(styled.style.plastic, styled.style.color) : undefined}
      className={cn(
        'flex min-h-16 items-center gap-3 px-3 py-2 transition-colors sm:gap-4',
        onOpen && 'cursor-pointer hover:bg-foreground/5 active:bg-foreground/10',
        isViewer && 'bg-foreground/10',
        styled && 'relative isolate text-foreground'
      )}
    >
      {styled && <RowBackdrop profileStyle={styled.style} seed={user._id} wide className="inset-x-0 inset-y-1" />}
      <span
        className={cn(
          'w-9 shrink-0 text-center font-display text-xl font-semibold leading-none tabular-nums select-none',
          !styled && (PODIUM_TEXT[rank - 1] ?? 'text-muted-foreground')
        )}
      >
        <span className={cn(styled && ROW_TEXT)}>{rank}</span>
      </span>

      <div className="min-w-0 flex-1">
        <UserCell user={user} meta={meta} />
      </div>

      {cells.map((cell, i) => (
        <span
          key={i}
          className={cn('hidden shrink-0 text-right text-sm tabular-nums sm:block', cell.wide ? 'w-28' : 'w-20')}
        >
          {cell.value && (
            <span className={cn(styled && ROW_TEXT)}>
              {cell.value} {cell.unit && <span className={cn(!styled && 'text-muted-foreground')}>{cell.unit}</span>}
            </span>
          )}
        </span>
      ))}

      <div className="flex shrink-0 items-center justify-end gap-2 sm:min-w-32">
        <span className={cn('flex items-center gap-2', styled && ROW_TEXT)}>
          {marker}
          <TimeDisplay value={formatTime(time)} isRecord={rank === 1 && !styled} />
        </span>
      </div>
      <span className={cn('flex shrink-0', styled && ROW_TEXT, styled && 'before:-inset-x-0 before:inset-y-1')}>
        {action}
      </span>
    </li>
  )
}
