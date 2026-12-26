import { styleTokens } from '@/entities/profile-style/model/style-tokens'
import type { StyledProfile } from '@/entities/profile-style/model/types'
import PlayerName from '@/features/free-play-room/ui/player-name'
import { cn } from '@/shared/lib/utils'

interface ChatAuthorProps {
  name: string
  isOwn: boolean
  styled?: StyledProfile
}

const CUT = '[clip-path:polygon(0_0,100%_0,100%_calc(100%-6px),calc(100%-6px)_100%,0_100%)]'

export default function ChatAuthor({ name, isOwn, styled }: ChatAuthorProps) {
  return (
    <span
      data-style-scope={styled ? '' : undefined}
      style={styled && styleTokens(styled.style.plastic, styled.style.color)}
      className={cn(
        'flex min-w-0 items-center gap-1.5 text-[13px] font-semibold',
        styled ? `bg-secondary py-0.5 pr-2.5 pl-1.5 text-foreground ${CUT}` : isOwn && 'text-primary'
      )}
    >
      <PlayerName name={name} styled={styled} />
    </span>
  )
}
