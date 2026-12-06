import {
  type DailyClaimEvent,
  type EventClaimResponse,
  type EventStatus,
  DAILY_CLAIM_EVENTS,
  activeDailyClaimEvent,
  eventDayKey,
  nextEventDayMs
} from '@nexustimer/contracts'
import type { AchievementsService } from '../achievements/achievements.service'
import type { UsersService } from '../users/users.service'
import type { EventProgress, EventsRepository } from './events.repository'

export type EventsService = {
  status(userId: string): Promise<EventStatus | null>
  claim(userId: string, eventId: string): Promise<EventClaimResponse | 'closed'>
}

type EventsDeps = {
  repository: EventsRepository
  achievements: Pick<AchievementsService, 'grant'>
  users: Pick<UsersService, 'forgetProfile'>
  now?: () => number
  events?: readonly DailyClaimEvent[]
}

export function createEventsService({
  repository,
  achievements,
  users,
  now = Date.now,
  events = DAILY_CLAIM_EVENTS
}: EventsDeps): EventsService {
  async function settleBadge(userId: string, event: DailyClaimEvent, progress: EventProgress, nowMs: number) {
    if (progress.badgeGranted || progress.days.length < event.requiredClaims) return false

    await achievements.grant(userId, event.badgeKey)
    await repository.markBadgeGranted(userId, event.id, new Date(nowMs))
    await users.forgetProfile(userId)
    return true
  }

  function toStatus(event: DailyClaimEvent, progress: EventProgress, nowMs: number): EventStatus {
    return {
      event,
      days: [...progress.days].sort(),
      claimedToday: progress.days.includes(eventDayKey(nowMs)),
      badgeGranted: progress.badgeGranted,
      nextResetAt: new Date(nextEventDayMs(nowMs)).toISOString()
    }
  }

  return {
    async status(userId) {
      const nowMs = now()
      const event = activeDailyClaimEvent(nowMs, events)
      if (!event) return null

      const progress = (await repository.find(userId, event.id)) ?? { days: [], badgeGranted: false }
      const settled = await settleBadge(userId, event, progress, nowMs)
      return toStatus(event, settled ? { ...progress, badgeGranted: true } : progress, nowMs)
    },

    async claim(userId, eventId) {
      const nowMs = now()
      const event = activeDailyClaimEvent(nowMs, events)
      if (!event || event.id !== eventId) return 'closed'

      const { added, progress } = await repository.addDay(userId, event.id, eventDayKey(nowMs))
      const badgeUnlocked = await settleBadge(userId, event, progress, nowMs)
      return {
        status: toStatus(event, badgeUnlocked ? { ...progress, badgeGranted: true } : progress, nowMs),
        claimed: added,
        badgeUnlocked
      }
    }
  }
}
