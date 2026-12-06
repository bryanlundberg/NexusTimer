import type { DailyClaimEvent } from '@nexustimer/contracts'
import { ACHIEVEMENTS_CONFIG } from '@/entities/achievement/model/achievements'
import type { RenderableBadge } from '@/entities/achievement/model/types'

export function eventBadge(event: DailyClaimEvent): RenderableBadge {
  const achievement = ACHIEVEMENTS_CONFIG.find((entry) => entry.id === event.badgeKey)
  if (achievement && achievement.type !== 'tiered') {
    const { id, title, description, icon, color, type } = achievement
    return { id, title, description, icon, color, type }
  }
  return {
    id: event.badgeKey,
    title: event.badgeKey,
    description: '',
    icon: `badge-${event.badgeKey}.svg`,
    type: 'granted'
  }
}
