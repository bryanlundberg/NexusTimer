import { useTranslations } from 'next-intl'
import { UserPlusGlyph } from '@/components/ui/glyph-icons'
import { useLivePlayers } from '@/features/free-play-room/model/useLivePlayers'
import { useRoomStyles } from '@/features/free-play-room/model/useRoomStyles'
import PlayerName from '@/features/free-play-room/ui/player-name'
import PlayerPlate from '@/features/free-play-room/ui/player-plate'
import RoomPlayerAvatar from '@/features/free-play-room/ui/room-player-avatar'
import RoundSolveTime from '@/features/free-play-room/ui/round-solve-time'
import { cn } from '@/shared/lib/utils'

interface RoomPlayersStripProps {
  selfId: string
  onInvite: () => void
  className?: string
}

export default function RoomPlayersStrip({ selfId, onInvite, className }: RoomPlayersStripProps) {
  const t = useTranslations('Multiplayer')
  const players = useLivePlayers()
  const styles = useRoomStyles()

  return (
    <div className={cn('flex h-13 shrink-0 items-center border-b border-border/50', className)}>
      <ul
        aria-label={t('people')}
        className="flex min-w-0 flex-1 gap-4 overflow-x-auto overscroll-x-contain px-4 py-1.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {players.map((player) => {
          const styled = styles.get(player.id)
          return (
            <li key={player.id} className="flex shrink-0">
              <PlayerPlate
                playerId={player.id}
                styled={styled}
                className={cn('gap-2', styled && 'h-10 gap-3 pr-3 pl-2')}
              >
                <RoomPlayerAvatar player={player} styled={styled} className="size-8" />
                <span className={cn('flex min-w-0 flex-col leading-tight', styled ? 'max-w-24' : 'max-w-20')}>
                  <span
                    className={cn(
                      'flex min-w-0 items-center gap-1 text-xs',
                      styled || player.id === selfId ? 'font-semibold' : 'text-muted-foreground'
                    )}
                  >
                    <PlayerName name={player.name} styled={styled} />
                  </span>
                  {player.solve && (
                    <RoundSolveTime solve={player.solve} className={cn('text-[13px]', styled && 'text-foreground')} />
                  )}
                </span>
              </PlayerPlate>
            </li>
          )
        })}
      </ul>
      <button
        type="button"
        onClick={onInvite}
        aria-label={t('invite')}
        className="grid size-12 shrink-0 cursor-pointer place-items-center border-l border-border/50 outline-none focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:ring-inset active:bg-muted/70"
      >
        <UserPlusGlyph aria-hidden className="size-5" />
      </button>
    </div>
  )
}
