import { useTranslations } from 'next-intl'
import { buttonVariants, Button } from '@/components/ui/button'
import { ArrowLeftGlyph, LockGlyph, UserPlusGlyph } from '@/components/ui/glyph-icons'
import { SidebarTrigger } from '@/components/ui/sidebar'
import type { RoomSnapshot } from '@nexustimer/contracts'
import RoomCodeChip from '@/features/free-play-room/ui/room-code-chip'
import RoomPlayersMenu from '@/features/free-play-room/ui/room-players-menu'
import type { RoomPresence } from '@/features/free-play-room/model/room-view'
import { Link } from '@/shared/config/i18n/navigation'
import { cn } from '@/shared/lib/utils'
import { CubeCategoryIcon } from '@/shared/ui/cube-category-icon/CubeCategoryIcon'

interface RoomHeaderProps {
  room: RoomSnapshot
  players: RoomPresence[]
  selfId: string
  onInvite: () => void
}

export default function RoomHeader({ room, players, selfId, onInvite }: RoomHeaderProps) {
  const t = useTranslations('Multiplayer')

  return (
    <header className="flex h-14 shrink-0 [@media(max-height:480px)]:h-12 items-center gap-1 px-1.5 md:gap-3 md:px-4">
      <SidebarTrigger className="size-9 shrink-0 max-md:border-0 max-md:bg-transparent md:border md:bg-background pointer-coarse:size-10 [&_svg]:size-5" />
      <Link
        href="/free-play"
        aria-label={t('back-to-lobby')}
        title={t('back-to-lobby')}
        className={cn(buttonVariants({ variant: 'ghost', size: 'icon' }), 'size-10 shrink-0 pointer-coarse:size-11')}
      >
        <ArrowLeftGlyph className="size-5" />
      </Link>

      <div className="flex min-w-0 flex-1 flex-col">
        <h1 className="flex min-w-0 items-center gap-1.5 text-base leading-tight font-semibold">
          {room.private && <LockGlyph aria-hidden className="size-3.5 shrink-0 text-muted-foreground" />}
          <span className="truncate">{room.name}</span>
        </h1>
        <p className="flex items-center gap-1.5 text-[13px] text-muted-foreground">
          <span aria-hidden className="size-3.5 shrink-0">
            <CubeCategoryIcon category={room.event} />
          </span>
          {room.event}
        </p>
      </div>

      {room.private && room.code && <RoomCodeChip code={room.code} />}
      {selfId === room.leaderId && <RoomPlayersMenu players={players} selfId={selfId} />}
      <Button
        size="sm"
        variant="outline"
        className="hidden h-9 gap-2 pointer-coarse:h-11 lg:inline-flex"
        onClick={onInvite}
      >
        <UserPlusGlyph className="size-4" />
        {t('invite')}
      </Button>
    </header>
  )
}
