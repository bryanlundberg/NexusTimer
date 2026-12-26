import { profileStyleSchema, type ProfileStyle, STYLED_USERS_LIMIT } from '@nexustimer/contracts'
import { Types } from 'mongoose'
import { describe, expect, it, vi } from 'vitest'
import { createProfilesService } from '../src/modules/profiles/profiles.service'
import { toPublicUser } from '../src/modules/users/public-user'
import type { ProfileStyleService } from '../src/modules/users/profile-style.routes'
import { createProfileCache, createStatsCache } from '../src/modules/users/users.cache'
import { toPublicProfile, type UsersRepository } from '../src/modules/users/users.repository'
import { createUsersService } from '../src/modules/users/users.service'
import { fakeRedis } from './fake-redis'
import { buildTestApp, testSessions } from './helpers'

const OWNER = '64b7f0c2a1b2c3d4e5f60718'
const STRANGER = '64b7f0c2a1b2c3d4e5f60719'
const plus = { since: 1_798_156_800_000 }
const profileStyle: ProfileStyle = {
  plastic: 'black',
  color: 'gold',
  plate: 'isometric',
  frame: 'laurel',
  name: 'foil',
  emblem: 'cube',
  finish: 'gloss',
  effect: 'turn'
}

const base = { name: 'Ana', username: 'ana', image: 'a.png' }
const doc = (fields: object = {}) => ({
  _id: new Types.ObjectId(OWNER),
  ...base,
  createdAt: new Date('2026-01-01T00:00:00.000Z'),
  updatedAt: new Date('2026-01-01T00:00:00.000Z'),
  ...fields
})

describe('who sees a profile style', () => {
  it('goes to rankings only while the account has Plus', () => {
    expect(toPublicUser(OWNER, { ...base, plus, profileStyle })).toEqual({ _id: OWNER, ...base, plus, profileStyle })
    expect(toPublicUser(OWNER, { ...base, profileStyle })).toEqual({ _id: OWNER, ...base })
    expect(toPublicUser(OWNER, { ...base, plus })).toEqual({ _id: OWNER, ...base })
  })

  it('leaves the profile when Plus is gone', () => {
    expect(toPublicProfile(doc({ plus, profileStyle }))).toMatchObject({ plus, profileStyle })
    expect(toPublicProfile(doc({ profileStyle }))).not.toHaveProperty('profileStyle')
    expect(toPublicProfile(doc())).not.toHaveProperty('plus')
  })

  it('tells only the owner about Plus until there is a style to show', async () => {
    const profile = async (fields: object, viewer: string | null) =>
      createProfilesService({
        users: {
          profile: async () => toPublicProfile(doc(fields)),
          privacy: async () => ({ statsVisibility: 'everyone' })
        } as never,
        social: {} as never,
        trainer: {} as never,
        sharedSolves: {} as never
      }).profile(OWNER, viewer)

    expect(await profile({ plus }, OWNER)).toMatchObject({ plus })
    expect(await profile({ plus }, STRANGER)).not.toHaveProperty('plus')
    expect(await profile({ plus, profileStyle }, null)).toMatchObject({ plus, profileStyle })
  })
})

describe('saving a profile style', () => {
  function setup(repository: Partial<UsersRepository>, granted: string[] = []) {
    const redis = fakeRedis()
    redis.strings.set(`user:profile:${OWNER}`, JSON.stringify({ _id: OWNER, ...base, plus }))
    const users = createUsersService({
      repository: repository as UsersRepository,
      profileCache: createProfileCache(redis.provider),
      statsCache: createStatsCache(redis.provider),
      achievements: {
        grantedKeys: async () => [...granted],
        revoke: async (_, key) => granted.splice(0, granted.length, ...granted.filter((k) => k !== key)).length
      }
    })
    const cached = () => JSON.parse(redis.strings.get(`user:profile:${OWNER}`) ?? 'null')
    return { users, cached }
  }

  it('shows the new style from the cache at once, and drops it when removed', async () => {
    const { users, cached } = setup({ setProfileStyle: async () => true })

    expect(await users.saveStyle(OWNER, profileStyle)).toBe(true)
    expect(cached()).toEqual({ _id: OWNER, ...base, plus, profileStyle })

    expect(await users.saveStyle(OWNER, null)).toBe(true)
    expect(cached()).toEqual({ _id: OWNER, ...base, plus })
  })

  it('leaves everything as it was for an account without Plus', async () => {
    const { users, cached } = setup({ setProfileStyle: async () => false })

    expect(await users.saveStyle(OWNER, profileStyle)).toBe(false)
    expect(cached()).toEqual({ _id: OWNER, ...base, plus })
  })

  it('rereads the profile after Plus is given or removed', async () => {
    const given = setup({ grantPlus: async (_, since) => ({ since }) })
    const removed = setup({ revokePlus: async () => true })

    expect(await given.users.grantPlus(OWNER, 5)).toEqual({ since: 5 })
    expect(await removed.users.revokePlus(OWNER)).toBe(true)
    expect([given.cached(), removed.cached()]).toEqual([null, null])
  })

  it('shows the patron badge once while the account has Plus, and drops even a manual one with it', async () => {
    let current: typeof plus | undefined = plus
    const setupWith = (granted: string[]) =>
      setup(
        {
          findProfile: async () => ({ _id: OWNER, ...base, plus: current }) as never,
          revokePlus: async () => {
            current = undefined
            return true
          }
        },
        granted
      )
    const badges = async ({ users }: ReturnType<typeof setup>) => {
      await users.forgetProfile(OWNER)
      return (await users.profile(OWNER))?.grantedAchievements
    }
    const bought = setupWith(['bug-hunter'])
    const manual = setupWith(['public-sponsor'])

    expect(await badges(bought)).toEqual(['bug-hunter', 'public-sponsor'])
    expect(await badges(manual)).toEqual(['public-sponsor'])

    await manual.users.revokePlus(OWNER)
    expect(await badges(manual)).toEqual([])
    expect(await badges(bought)).toEqual(['bug-hunter'])
  })
})

describe('profile style routes', () => {
  const URL = '/api/v1/users/profile-style'
  const appWith = (saveStyle: ProfileStyleService['saveStyle'], userId: string | null = OWNER) =>
    buildTestApp({ sessions: testSessions(userId), profileStyle: { saveStyle, publicProfiles: vi.fn() } })
  const put = (body: unknown) => ({
    method: 'PUT',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body)
  })

  it('saves and removes the style of whoever is signed in', async () => {
    const saveStyle = vi.fn<ProfileStyleService['saveStyle']>(async () => true)
    const app = appWith(saveStyle)

    expect((await app.request(URL, put(profileStyle))).status).toBe(204)
    expect((await app.request(URL, { method: 'DELETE' })).status).toBe(204)
    expect(saveStyle.mock.calls).toEqual([
      [OWNER, profileStyle],
      [OWNER, null]
    ])
  })

  it('gives the light sweep to a style that names no effect', async () => {
    const saveStyle = vi.fn<ProfileStyleService['saveStyle']>(async () => true)
    const { effect: _, ...older } = profileStyle

    expect((await appWith(saveStyle).request(URL, put(older))).status).toBe(204)
    expect(saveStyle).toHaveBeenCalledWith(OWNER, { ...profileStyle, effect: 'shine' })
  })

  it('answers 403 without Plus and 401 without a session', async () => {
    const saveStyle = vi.fn<ProfileStyleService['saveStyle']>(async () => false)

    const withoutPlus = await appWith(saveStyle).request(URL, put(profileStyle))
    const anonymous = await appWith(saveStyle, null).request(URL, put(profileStyle))

    expect(withoutPlus.status).toBe(403)
    expect(await withoutPlus.json()).toEqual({ message: 'plus-required' })
    expect(anonymous.status).toBe(401)
    expect(saveStyle).toHaveBeenCalledOnce()
  })

  it('never stores options that are not on offer, missing slots or a self-given Plus', async () => {
    const saveStyle = vi.fn<ProfileStyleService['saveStyle']>()
    const app = appWith(saveStyle)
    const { finish: _, ...incomplete } = profileStyle

    const bodies = [{ ...profileStyle, frame: 'crown' }, incomplete, { ...profileStyle, plus }, null]
    const statuses = await Promise.all(bodies.map(async (body) => (await app.request(URL, put(body))).status))

    expect(statuses).toEqual([400, 400, 400, 400])
    expect(saveStyle).not.toHaveBeenCalled()
  })

  it('gives anyone the styles of several people in one go, and only the styles', async () => {
    const publicProfiles = vi.fn<ProfileStyleService['publicProfiles']>(
      async () =>
        new Map([
          [OWNER, toPublicUser(OWNER, { ...base, goal: 'sub-10', plus, profileStyle })],
          [STRANGER, toPublicUser(STRANGER, { ...base, plus })]
        ])
    )
    const app = buildTestApp({ sessions: testSessions(null), profileStyle: { saveStyle: vi.fn(), publicProfiles } })

    const response = await app.request(`${URL}?ids=${OWNER},${STRANGER}`)

    expect(await response.json()).toEqual([{ _id: OWNER, plus, profileStyle }])
    expect(publicProfiles).toHaveBeenCalledWith([OWNER, STRANGER])
  })

  it('turns down a list of people that is missing, broken or too long', async () => {
    const publicProfiles = vi.fn<ProfileStyleService['publicProfiles']>()
    const app = buildTestApp({ profileStyle: { saveStyle: vi.fn(), publicProfiles } })
    const tooMany = Array.from({ length: STYLED_USERS_LIMIT + 1 }, () => OWNER).join(',')

    const queries = ['', '?ids=', '?ids=ana', `?ids=${OWNER},`, `?ids=${tooMany}`]
    const statuses = await Promise.all(queries.map(async (query) => (await app.request(URL + query)).status))

    expect(statuses).toEqual([400, 400, 400, 400, 400])
    expect(publicProfiles).not.toHaveBeenCalled()
  })

  it('keeps Plus out of the regular profile form', async () => {
    const update = vi.fn()
    const app = buildTestApp({ sessions: testSessions(OWNER), profiles: { update } as never })

    const patch = (body: unknown) => app.request(`/api/v1/users/${OWNER}`, { ...put(body), method: 'PATCH' })

    expect((await patch({ plus })).status).toBe(400)
    expect((await patch({ profileStyle })).status).toBe(400)
    expect(update).not.toHaveBeenCalled()
  })

  it('accepts every style the schema describes', () => {
    expect(profileStyleSchema.parse(profileStyle)).toEqual(profileStyle)
  })
})
