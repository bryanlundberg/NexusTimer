import Image from 'next/image'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { CheckGlyph, EyeGlyph } from '@/components/ui/glyph-icons'
import type { StyledProfile } from '@/entities/profile-style/model/types'
import { FramedAvatar } from '@/entities/profile-style/ui/FramedAvatar'
import { TimerStatus } from '@/features/timer/model/enums'
import type { LivePlayer } from '@/features/free-play-room/model/live-players'
import { cn } from '@/shared/lib/utils'

interface RoomPlayerAvatarProps {
  player: LivePlayer
  styled?: StyledProfile
  className?: string
}

export default function RoomPlayerAvatar({ player, styled, className }: RoomPlayerAvatarProps) {
  const frame = styled?.style.frame ?? 'none'

  return (
    <FramedAvatar frame={frame} seed={player.id}>
      <span className={cn('block shrink-0 rounded-full', styled && 'bg-background')}>
        <span className={cn('relative block size-10', !player.online && 'opacity-50', className)}>
          <Avatar className={cn('size-full rounded-full', player.isLeader && 'ring-2 ring-record')}>
            {player.image && <AvatarImage className="object-cover" src={player.image} alt="" />}
            <AvatarFallback className="rounded-full text-sm font-semibold">
              {player.name?.[0]?.toUpperCase()}
            </AvatarFallback>
          </Avatar>
          {player.status === TimerStatus.SOLVING && (
            <Image
              src="/utils/solving.webp"
              unoptimized
              alt=""
              width={40}
              height={40}
              className="absolute inset-0 size-full rounded-full object-cover"
            />
          )}
          {player.status === TimerStatus.INSPECTING && (
            <span className="absolute inset-0 grid place-items-center rounded-full bg-black/55">
              <EyeGlyph aria-hidden className="size-4 text-white" />
            </span>
          )}
          {player.status === TimerStatus.WAITING_NEXT_ROUND && (
            <span
              className={cn(
                'absolute -right-0.5 -bottom-0.5 grid size-4 place-items-center rounded-full bg-success text-background ring-2 ring-background',
                frame !== 'none' && 'z-20'
              )}
            >
              <CheckGlyph aria-hidden className="size-2.5" />
            </span>
          )}
        </span>
      </span>
    </FramedAvatar>
  )
}
