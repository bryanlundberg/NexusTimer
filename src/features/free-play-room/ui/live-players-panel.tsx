import { useTranslations } from 'next-intl'
import { TrophyGlyph } from '@/components/ui/glyph-icons'
import { TimerStatus } from '@/features/timer/model/enums'
import { useLivePlayers } from '@/features/free-play-room/model/useLivePlayers'
import RoomPlayerAvatar from '@/features/free-play-room/ui/room-player-avatar'
import RoundSolveTime from '@/features/free-play-room/ui/round-solve-time'
import { cn } from '@/shared/lib/utils'

const STATUS_LABEL: Partial<Record<TimerStatus, string>> = {
  [TimerStatus.SOLVING]: 'status.solving',
  [TimerStatus.INSPECTING]: 'status.inspecting',
  [TimerStatus.WAITING_NEXT_ROUND]: 'status.done',
  [TimerStatus.IDLE]: 'status.idle'
}

export default function LivePlayersPanel({ selfId }: { selfId: string }) {
  const t = useTranslations('Multiplayer')
  const players = useLivePlayers()

  return (
    <ul aria-label={t('current-round')} className="flex flex-col">
      {players.map((player) => (
        <li key={player.id} className="flex min-w-0 items-center gap-3 py-2">
          <RoomPlayerAvatar player={player} className="size-9" />
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="flex min-w-0 items-center gap-1.5">
              <span
                className={cn('truncate text-sm leading-tight', player.id === selfId ? 'font-semibold' : 'font-medium')}
              >
                {player.name}
              </span>
              {player.wins > 0 && (
                <span className="flex shrink-0 items-center gap-0.5 text-xs font-semibold text-record tabular-nums">
                  <TrophyGlyph aria-hidden className="size-3" />
                  {player.wins}
                </span>
              )}
            </span>
            <span className="truncate text-xs text-muted-foreground">
              {t(STATUS_LABEL[player.status] ?? 'status.idle')}
              {player.isLeader && ` · ${t('leader')}`}
            </span>
          </span>
          {player.solve && <RoundSolveTime solve={player.solve} className="shrink-0 text-base" />}
        </li>
      ))}
    </ul>
  )
}
