export type DailyClaimEvent = {
  id: string
  badgeKey: string
  startsAt: string
  endsAt: string
  requiredClaims: number
}

export const DAILY_CLAIM_EVENTS = [
  {
    id: 'winter-2026',
    badgeKey: 'winter-2026',
    startsAt: '2026-12-19T00:00:00.000Z',
    endsAt: '2027-01-01T00:00:00.000Z',
    requiredClaims: 7
  }
] as const satisfies readonly DailyClaimEvent[]

const DAY_MS = 86_400_000

export function activeDailyClaimEvent(
  nowMs: number,
  events: readonly DailyClaimEvent[] = DAILY_CLAIM_EVENTS
): DailyClaimEvent | null {
  return events.find((event) => Date.parse(event.startsAt) <= nowMs && nowMs < Date.parse(event.endsAt)) ?? null
}

export const eventDayKey = (nowMs: number) => new Date(nowMs).toISOString().slice(0, 10)

export const nextEventDayMs = (nowMs: number) => (Math.floor(nowMs / DAY_MS) + 1) * DAY_MS

export type EventStatus = {
  event: DailyClaimEvent
  days: string[]
  claimedToday: boolean
  badgeGranted: boolean
  nextResetAt: string
}

export type EventStatusResponse = { status: EventStatus | null }

export type EventClaimResponse = { status: EventStatus; claimed: boolean; badgeUnlocked: boolean }
