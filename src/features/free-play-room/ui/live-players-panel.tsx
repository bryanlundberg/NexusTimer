import { useTranslations } from 'next-intl'
import { TrophyGlyph } from '@/components/ui/glyph-icons'
import { TimerStatus } from '@/features/timer/model/enums'
import { useLivePlayers } from '@/features/free-play-room/model/useLivePlayers'
import { useRoomStyles } from '@/features/free-play-room/model/useRoomStyles'
import PlayerName from '@/features/free-play-room/ui/player-name'
import PlayerPlate from '@/features/free-play-room/ui/player-plate'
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
  const styles = useRoomStyles()

  return (
    <ul aria-label={t('current-round')} className="flex flex-col">
      {players.map((player) => {
        const styled = styles.get(player.id)
        return (
          <li key={player.id} className={cn('flex min-w-0 items-center gap-3', styled ? 'py-1' : 'py-2')}>
            <PlayerPlate
              player={player}
              styled={styled}
              className={cn('mr-auto gap-3 pr-2', styles.size > 0 && 'pl-2', styled && 'h-12 gap-5')}
            >
              <RoomPlayerAvatar player={player} styled={styled} className="size-9" />
              <span className="flex min-w-0 flex-col">
                <span
                  className={cn(
                    'flex min-w-0 items-center gap-1.5 text-sm leading-tight',
                    styled || player.id === selfId ? 'font-semibold' : 'font-medium'
                  )}
                >
                  <PlayerName name={player.name} styled={styled} />
                  {player.wins > 0 && (
                    <span
                      className={cn(
                        'flex shrink-0 items-center gap-0.5 text-xs font-semibold tabular-nums',
                        !styled && 'text-record'
                      )}
                    >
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
            </PlayerPlate>
            {player.solve && <RoundSolveTime solve={player.solve} className="shrink-0 text-base" />}
          </li>
        )
      })}
    </ul>
  )
}
