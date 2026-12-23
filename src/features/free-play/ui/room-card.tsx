import type { RoomSummary } from '@nexustimer/contracts'
import { useLocale, useTranslations } from 'next-intl'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { ChevronRightGlyph, LockGlyph, TimerGlyph } from '@/components/ui/glyph-icons'
import { Link } from '@/shared/config/i18n/navigation'
import dayjs from '@/shared/lib/dayjs'
import { useCountdown } from '@/shared/model/useCountdown'
import { CubeCategoryIcon } from '@/shared/ui/cube-category-icon/CubeCategoryIcon'

interface RoomCardProps {
  room: RoomSummary
  onJoinPrivate?: () => void
}

const VISIBLE_AVATARS = 3

const ROW =
  '-mx-2 flex min-w-0 cursor-pointer items-center gap-3.5 px-2 py-4 text-left transition-colors outline-none hover:bg-muted/40 focus-visible:ring-2 focus-visible:ring-ring/60 active:bg-muted/70'

export default function RoomCard({ room, onJoinPrivate }: RoomCardProps) {
  const t = useTranslations('Multiplayer')
  const locale = useLocale()
  const { mmss, isFinished } = useCountdown(room.roundDeadline || undefined)
  const { players } = room
  const extra = players.length - VISIBLE_AVATARS

  const content = (
    <>
      <span aria-hidden className="size-9 shrink-0 text-foreground/80">
        <CubeCategoryIcon category={room.event} />
      </span>

      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="flex min-w-0 items-center gap-1.5 text-base font-semibold">
          {room.private && <LockGlyph className="size-3.5 shrink-0 text-muted-foreground" />}
          <span className="truncate">{room.name}</span>
        </span>
        <span className="flex min-w-0 flex-wrap items-center gap-x-2 text-[13px] text-muted-foreground tabular-nums">
          <span>{room.event}</span>
          <span>{t('room-card.players-online', { count: players.length })}</span>
          <span className="hidden sm:inline">{dayjs(room.createdAt).locale(locale).fromNow()}</span>
        </span>
      </span>

      <span className="flex shrink-0 flex-col items-end gap-1 sm:flex-row-reverse sm:items-center sm:gap-5">
        <span
          title={t('create-room.max-round-time')}
          className="flex w-16 items-center justify-end gap-1 text-[13px] text-muted-foreground tabular-nums"
        >
          <TimerGlyph aria-hidden className="size-3.5" />
          {room.roundDeadline > 0 && !isFinished ? mmss : `${room.maxRoundTime / 60}:00`}
        </span>
        <span className="flex -space-x-2">
          {players.slice(0, VISIBLE_AVATARS).map((player) => (
            <Avatar key={player.userId} title={player.name} className="size-7 rounded-full ring-2 ring-background">
              <AvatarImage
                className="object-cover"
                src={player.image ?? undefined}
                alt={player.name || t('anonymous')}
              />
              <AvatarFallback className="rounded-full text-xs">{player.name?.[0]?.toUpperCase() ?? '?'}</AvatarFallback>
            </Avatar>
          ))}
          {extra > 0 && (
            <span className="grid size-7 place-items-center rounded-full bg-muted text-[11px] font-medium ring-2 ring-background">
              +{extra}
            </span>
          )}
        </span>
      </span>
      <ChevronRightGlyph aria-hidden className="size-4 shrink-0 text-muted-foreground" />
    </>
  )

  if (room.private && onJoinPrivate) {
    return (
      <button type="button" className={`${ROW} w-[calc(100%+1rem)]`} onClick={onJoinPrivate}>
        {content}
      </button>
    )
  }

  return (
    <Link href={`/free-play/${room.roomId}`} className={ROW}>
      {content}
    </Link>
  )
}
