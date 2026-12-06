import type { DailyClaimEvent, EventClaimResponse, EventStatusResponse } from '@nexustimer/contracts'
import { describe, expect, it, vi } from 'vitest'
import type { EventProgress, EventsRepository } from '../src/modules/events/events.repository'
import { createEventsService, type EventsService } from '../src/modules/events/events.service'
import { buildTestApp, testSessions } from './helpers'

const USER = 'user-1'

const EVENT: DailyClaimEvent = {
  id: 'winter-test',
  badgeKey: 'winter-test',
  startsAt: '2026-12-19T00:00:00.000Z',
  endsAt: '2027-01-01T00:00:00.000Z',
  requiredClaims: 3
}

const at = (iso: string) => Date.parse(iso)

function memoryRepository(): EventsRepository & { store: Map<string, EventProgress> } {
  const store = new Map<string, EventProgress>()
  const key = (userId: string, eventId: string) => `${userId}:${eventId}`
  return {
    store,
    async find(userId, eventId) {
      const found = store.get(key(userId, eventId))
      return found ? { days: [...found.days], badgeGranted: found.badgeGranted } : null
    },
    async addDay(userId, eventId, day) {
      const current = store.get(key(userId, eventId)) ?? { days: [], badgeGranted: false }
      const added = !current.days.includes(day)
      const progress = { ...current, days: added ? [...current.days, day] : current.days }
      store.set(key(userId, eventId), progress)
      return { added, progress: { ...progress, days: [...progress.days] } }
    },
    async markBadgeGranted(userId, eventId) {
      const current = store.get(key(userId, eventId))
      if (current) current.badgeGranted = true
    }
  }
}

function serviceAt(initialIso: string) {
  let nowMs = at(initialIso)
  const repository = memoryRepository()
  const grant = vi.fn((_userId: string, key: string) => Promise.resolve({ key, createdAt: '' }))
  const forgetProfile = vi.fn(() => Promise.resolve())
  const service = createEventsService({
    repository,
    achievements: { grant },
    users: { forgetProfile },
    now: () => nowMs,
    events: [EVENT]
  })
  return { service, repository, grant, forgetProfile, setNow: (iso: string) => (nowMs = at(iso)) }
}

describe('events service', () => {
  it('reports no event before it starts or after it ends', async () => {
    const { service, setNow } = serviceAt('2026-12-18T23:59:59.999Z')
    expect(await service.status(USER)).toBeNull()
    expect(await service.claim(USER, EVENT.id)).toBe('closed')

    setNow('2027-01-01T00:00:00.000Z')
    expect(await service.status(USER)).toBeNull()
    expect(await service.claim(USER, EVENT.id)).toBe('closed')
  })

  it('rejects a claim for an event that is not the active one', async () => {
    const { service } = serviceAt('2026-12-20T10:00:00.000Z')
    expect(await service.claim(USER, 'winter-2025')).toBe('closed')
  })

  it('counts one claim per UTC day', async () => {
    const { service, setNow } = serviceAt('2026-12-19T00:00:00.000Z')

    const first = await service.claim(USER, EVENT.id)
    setNow('2026-12-19T23:59:59.999Z')
    const repeat = await service.claim(USER, EVENT.id)
    setNow('2026-12-20T00:00:00.000Z')
    const nextDay = await service.claim(USER, EVENT.id)

    expect(first).toMatchObject({ claimed: true, status: { days: ['2026-12-19'], claimedToday: true } })
    expect(repeat).toMatchObject({ claimed: false, status: { days: ['2026-12-19'] } })
    expect(nextDay).toMatchObject({ claimed: true, status: { days: ['2026-12-19', '2026-12-20'] } })
  })

  it('tells whether today is claimed and when the next day starts', async () => {
    const { service, setNow } = serviceAt('2026-12-21T15:30:00.000Z')

    expect(await service.status(USER)).toMatchObject({
      days: [],
      claimedToday: false,
      badgeGranted: false,
      nextResetAt: '2026-12-22T00:00:00.000Z'
    })

    await service.claim(USER, EVENT.id)
    expect(await service.status(USER)).toMatchObject({ claimedToday: true })

    setNow('2026-12-22T00:00:01.000Z')
    expect(await service.status(USER)).toMatchObject({ claimedToday: false, days: ['2026-12-21'] })
  })

  it('grants the badge with the claim that reaches the goal, once', async () => {
    const { service, grant, forgetProfile, setNow } = serviceAt('2026-12-19T08:00:00.000Z')

    await service.claim(USER, EVENT.id)
    setNow('2026-12-23T08:00:00.000Z')
    const second = (await service.claim(USER, EVENT.id)) as EventClaimResponse
    setNow('2026-12-31T23:00:00.000Z')
    const third = (await service.claim(USER, EVENT.id)) as EventClaimResponse
    const again = (await service.claim(USER, EVENT.id)) as EventClaimResponse

    expect(second.badgeUnlocked).toBe(false)
    expect(third).toMatchObject({ badgeUnlocked: true, status: { badgeGranted: true } })
    expect(again).toMatchObject({ claimed: false, badgeUnlocked: false, status: { badgeGranted: true } })
    expect(grant).toHaveBeenCalledTimes(1)
    expect(grant).toHaveBeenCalledWith(USER, 'winter-test')
    expect(forgetProfile).toHaveBeenCalledWith(USER)
  })

  it('finishes a grant that failed after the goal was reached', async () => {
    const { service, repository, grant } = serviceAt('2026-12-25T12:00:00.000Z')
    repository.store.set(`${USER}:${EVENT.id}`, {
      days: ['2026-12-19', '2026-12-20', '2026-12-21'],
      badgeGranted: false
    })

    expect(await service.status(USER)).toMatchObject({ badgeGranted: true })
    expect(grant).toHaveBeenCalledTimes(1)
  })
})

describe('events routes', () => {
  function appWith(overrides: Partial<EventsService>, userId: string | null = USER) {
    const unused = () => Promise.reject(new Error('not used'))
    return buildTestApp({
      events: { status: unused, claim: unused, ...overrides },
      sessions: testSessions(userId)
    })
  }

  it('require a session', async () => {
    const app = appWith({}, null)
    expect((await app.request('/api/v1/events/active')).status).toBe(401)
    expect((await app.request('/api/v1/events/winter-2026/claim', { method: 'POST' })).status).toBe(401)
  })

  it('return the status without caching it', async () => {
    const status = vi.fn(() => Promise.resolve(null))
    const res = await appWith({ status }).request('/api/v1/events/active')

    expect(res.headers.get('cache-control')).toBe('private, no-store')
    expect((await res.json()) as EventStatusResponse).toEqual({ status: null })
    expect(status).toHaveBeenCalledWith(USER)
  })

  it('answer 409 when the event is closed', async () => {
    const claim = vi.fn(() => Promise.resolve('closed' as const))
    const res = await appWith({ claim }).request('/api/v1/events/winter-2026/claim', { method: 'POST' })

    expect(res.status).toBe(409)
    expect(claim).toHaveBeenCalledWith(USER, 'winter-2026')
  })
})
