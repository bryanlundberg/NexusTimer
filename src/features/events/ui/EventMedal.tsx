import type { DailyClaimEvent } from '@nexustimer/contracts'
import { AchievementMedal } from '@/entities/achievement/ui/AchievementMedal'
import { eventBadge } from '@/features/events/lib/eventBadge'

interface EventMedalProps {
  event: DailyClaimEvent
  claimed: number
  earned: boolean
  showcase?: boolean
  className?: string
}

export function EventMedal({ event, claimed, earned, showcase, className }: EventMedalProps) {
  const { id, type, color } = eventBadge(event)

  return (
    <AchievementMedal
      id={id}
      type={type}
      color={color}
      level={earned ? 1 : 0}
      maxLevel={1}
      progress={Math.min(1, claimed / event.requiredClaims)}
      preview
      showcase={showcase}
      className={className}
    />
  )
}
