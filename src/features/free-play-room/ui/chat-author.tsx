import type { StyledProfile } from '@/entities/profile-style/model/types'
import PlayerName from '@/features/free-play-room/ui/player-name'
import PlayerPlate from '@/features/free-play-room/ui/player-plate'
import { cn } from '@/shared/lib/utils'

interface ChatAuthorProps {
  userId: string
  name: string
  isOwn: boolean
  styled?: StyledProfile
}

export default function ChatAuthor({ userId, name, isOwn, styled }: ChatAuthorProps) {
  return (
    <PlayerPlate
      player={{ id: userId, name }}
      styled={styled}
      className={cn('gap-1.5 text-[13px] font-semibold', !styled && isOwn && 'text-primary')}
    >
      <PlayerName name={name} styled={styled} />
    </PlayerPlate>
  )
}
