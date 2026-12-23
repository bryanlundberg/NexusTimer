import { useTranslations } from 'next-intl'
import { UserPlusGlyph } from '@/components/ui/glyph-icons'
import { useLivePlayers } from '@/features/free-play-room/model/useLivePlayers'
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

  return (
    <div className={cn('flex h-13 shrink-0 items-center border-b border-border/50', className)}>
      <ul
        aria-label={t('people')}
        className="flex min-w-0 flex-1 gap-4 overflow-x-auto overscroll-x-contain px-4 py-1.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {players.map((player) => (
          <li key={player.id} className="flex shrink-0 items-center gap-2">
            <RoomPlayerAvatar player={player} className="size-8" />
            <span className="flex max-w-20 flex-col leading-tight">
              <span
                className={cn('truncate text-xs', player.id === selfId ? 'font-semibold' : 'text-muted-foreground')}
              >
                {player.name}
              </span>
              {player.solve && <RoundSolveTime solve={player.solve} className="text-[13px]" />}
            </span>
          </li>
        ))}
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
