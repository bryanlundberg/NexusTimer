import { USER_STATS_VERSION, type UserStatsSummary } from '@nexustimer/contracts'
import { describe, expect, it } from 'vitest'
import { createHandleCache } from '../src/modules/users/handle.cache'
import { createProfileCache, createStatsCache } from '../src/modules/users/users.cache'
import type { UsersRepository } from '../src/modules/users/users.repository'
import { buildProfileUpdate, createUsersService } from '../src/modules/users/users.service'
import { fakeRedis } from './fake-redis'

describe('users service', () => {
  it('reads cached profiles first, keeps only public fields and asks the database for the rest', async () => {
    const redis = fakeRedis()
    redis.strings.set(
      'user:profile:u1',
      JSON.stringify({
        _id: 'u1',
        name: 'Ana',
        username: 'ana',
        image: 'a.png',
        email: 'ana@private.test',
        country: 'MX',
        bio: 'hi'
      })
    )
    const asked: string[][] = []
    const repository = {
      async findPublicProfiles(ids: string[]) {
        asked.push(ids)
        return ids.map((id) => ({ _id: id, name: `name ${id}`, image: `${id}.png` }))
      }
    } as unknown as UsersRepository

    const profiles = await createUsersService({
      repository,
      profileCache: createProfileCache(redis.provider),
      statsCache: createStatsCache(redis.provider),
      achievements: { grantedKeys: async () => [], revoke: async () => 0 }
    }).publicProfiles(['u1', 'u2', 'u2'])

    expect(profiles.get('u1')).toEqual({ _id: 'u1', name: 'Ana', username: 'ana', image: 'a.png', country: 'MX' })
    expect(profiles.get('u2')).toEqual({ _id: 'u2', name: 'name u2', image: 'u2.png' })
    expect(asked).toEqual([['u2']])
  })

  it('rereads profiles cached before they carried a username', async () => {
    const redis = fakeRedis()
    redis.strings.set('user:profile:u1', JSON.stringify({ _id: 'u1', name: 'Ana', image: 'a.png' }))
    const repository = {
      findPublicProfiles: async (ids: string[]) =>
        ids.map((id) => ({ _id: id, name: 'Ana', username: 'ana', image: '' })),
      findProfile: async (id: string) => ({ _id: id, name: 'Ana', username: 'ana', image: '' })
    } as unknown as UsersRepository
    const users = createUsersService({
      repository,
      profileCache: createProfileCache(redis.provider),
      statsCache: createStatsCache(redis.provider),
      achievements: { grantedKeys: async () => [], revoke: async () => 0 }
    })

    expect((await users.publicProfiles(['u1'])).get('u1')?.username).toBe('ana')
    expect((await users.profile('u1'))?.username).toBe('ana')
    expect(JSON.parse(redis.strings.get('user:profile:u1')!)).toMatchObject({ username: 'ana' })
  })

  it('falls back to the database when Redis is down', async () => {
    const redis = fakeRedis()
    redis.state.down = true
    const repository = {
      findPublicProfiles: async (ids: string[]) => ids.map((id) => ({ _id: id, name: id, image: '' }))
    } as unknown as UsersRepository

    const profiles = await createUsersService({
      repository,
      profileCache: createProfileCache(redis.provider),
      statsCache: createStatsCache(redis.provider),
      achievements: { grantedKeys: async () => [], revoke: async () => 0 }
    }).publicProfiles(['u1'])

    expect([...profiles.keys()]).toEqual(['u1'])
  })
})

describe('users service writes', () => {
  function setup(repository: Partial<UsersRepository>) {
    const redis = fakeRedis()
    redis.strings.set('user:profile:u1', '{}')
    redis.strings.set('user:stats:u1', '{}')
    const users = createUsersService({
      repository: repository as UsersRepository,
      profileCache: createProfileCache(redis.provider),
      statsCache: createStatsCache(redis.provider),
      achievements: { grantedKeys: async () => [], revoke: async () => 0 }
    })
    return { users, redis }
  }

  const snapshot = { version: USER_STATS_VERSION, backupUpdatedAt: 5, summary: {} as UserStatsSummary }

  it('patches the cached backup and keeps the stats until the new ones land', async () => {
    const { users, redis } = setup({ setBackup: async () => true })
    const backup = { url: 'https://files.test/b.json', updatedAt: 5 }

    expect(await users.setBackup('u1', backup)).toBe(true)
    expect(JSON.parse(redis.strings.get('user:profile:u1')!)).toEqual({ backup })
    expect(redis.strings.get('user:stats:u1')).toBe('{}')

    await users.setBackup('u1', null)
    expect(JSON.parse(redis.strings.get('user:profile:u1')!)).toEqual({})
  })

  it('patches the cached image and keeps the stats', async () => {
    const { users, redis } = setup({ setImage: async () => true })

    expect(await users.setImage('u1', 'https://files.test/a.png')).toBe(true)
    expect(JSON.parse(redis.strings.get('user:profile:u1')!)).toEqual({ image: 'https://files.test/a.png' })
    expect(redis.strings.get('user:stats:u1')).toBe('{}')
  })

  it('drops only the profile cache when the image owner is missing', async () => {
    const { users, redis } = setup({ setImage: async () => false })

    expect(await users.setImage('u1', 'https://files.test/a.png')).toBe(false)
    expect(redis.strings.has('user:profile:u1')).toBe(false)
    expect(redis.strings.has('user:stats:u1')).toBe(true)
  })

  it('caches stats only when the snapshot was saved', async () => {
    const saved = setup({ saveStats: async () => 'saved' })
    const stale = setup({ saveStats: async () => 'stale' })

    await saved.users.saveStats('u1', snapshot)
    await stale.users.saveStats('u1', snapshot)

    expect(JSON.parse(saved.redis.strings.get('user:stats:u1')!)).toEqual(snapshot)
    expect(stale.redis.strings.get('user:stats:u1')).toBe('{}')
  })
})

describe('buildProfileUpdate', () => {
  it('sets values, unsets cleared ones and skips untouched fields', () => {
    expect(buildProfileUpdate({ name: 'Ana', bio: null, links: [], goal: undefined })).toEqual({
      $set: { name: 'Ana' },
      $unset: { bio: '', links: '' }
    })
    expect(buildProfileUpdate({ goal: undefined })).toBeNull()
  })

  it('omits the operator that has nothing to do', () => {
    expect(buildProfileUpdate({ goal: 'Sub 10' })).toEqual({ $set: { goal: 'Sub 10' } })
    expect(buildProfileUpdate({ country: null })).toEqual({ $unset: { country: '' } })
    expect(buildProfileUpdate({})).toBeNull()
  })
})

describe('users service profiles and stats', () => {
  const profile = {
    _id: 'u1',
    name: 'Ana',
    username: 'ana',
    image: 'a.png',
    backup: { url: 'b.json', updatedAt: 100 },
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z'
  }
  const summary = { totalSolves: 3 } as unknown as UserStatsSummary

  function setup(snapshot: { version: number; backupUpdatedAt: number } | null = null) {
    const redis = fakeRedis()
    const calls = { findProfile: 0, statsSnapshot: 0, backupUpdatedAt: 0 }
    const repository = {
      async findProfile() {
        calls.findProfile++
        return profile
      },
      async updateProfile() {
        return profile
      },
      async backupUpdatedAt() {
        calls.backupUpdatedAt++
        return 100
      },
      async statsSnapshot() {
        calls.statsSnapshot++
        return snapshot && { ...snapshot, summary }
      }
    } as unknown as UsersRepository
    const service = createUsersService({
      repository,
      profileCache: createProfileCache(redis.provider),
      statsCache: createStatsCache(redis.provider),
      achievements: { grantedKeys: async () => ['early'], revoke: async () => 0 }
    })
    return { service, redis, calls }
  }

  it('builds the profile once with its achievements and serves it from the cache', async () => {
    const { service, calls } = setup()

    expect(await service.profile('u1')).toEqual({ ...profile, grantedAchievements: ['early'] })
    expect(await service.profile('u1')).toEqual({ ...profile, grantedAchievements: ['early'] })
    expect(calls.findProfile).toBe(1)
  })

  it('rewrites the cached profile after an update and keeps its achievements', async () => {
    const { service, redis, calls } = setup()
    await service.profile('u1')

    await service.updateProfile('u1', { name: 'Ana B' })

    expect(JSON.parse(redis.strings.get('user:profile:u1')!)).toEqual({ ...profile, grantedAchievements: ['early'] })
    expect(await service.profile('u1')).toEqual({ ...profile, grantedAchievements: ['early'] })
    expect(calls.findProfile).toBe(1)
  })

  it('serves stats that match the current backup and stats version', async () => {
    const fresh = setup({ version: USER_STATS_VERSION, backupUpdatedAt: 100 })
    expect(await fresh.service.statsSummary('u1')).toEqual({ summary, pending: false })
    expect(await fresh.service.statsSummary('u1')).toEqual({ summary, pending: false })
    expect(fresh.calls.statsSnapshot).toBe(1)

    const oldVersion = setup({ version: USER_STATS_VERSION - 1, backupUpdatedAt: 100 })
    expect(await oldVersion.service.statsSummary('u1')).toBeNull()
  })

  it('serves the previous backup stats as pending while the new ones are computed', async () => {
    const { service, redis } = setup({ version: USER_STATS_VERSION, backupUpdatedAt: 99 })

    expect(await service.statsSummary('u1')).toEqual({ summary, pending: true })
    expect(redis.strings.has('user:stats:u1')).toBe(false)
  })

  it('never serves stats of a backup newer than the current one', async () => {
    const { service } = setup({ version: USER_STATS_VERSION, backupUpdatedAt: 101 })

    expect(await service.statsSummary('u1')).toBeNull()
  })

  it('replaces a cached summary from an older backup with the fresh one from the database', async () => {
    const { service, redis, calls } = setup({ version: USER_STATS_VERSION, backupUpdatedAt: 100 })
    redis.strings.set(
      'user:stats:u1',
      JSON.stringify({ version: USER_STATS_VERSION, backupUpdatedAt: 50, summary: {} })
    )

    expect(await service.statsSummary('u1')).toEqual({ summary, pending: false })
    expect(calls.statsSnapshot).toBe(1)
    expect(JSON.parse(redis.strings.get('user:stats:u1')!).backupUpdatedAt).toBe(100)
  })

  it('answers null before the first summary exists', async () => {
    expect(await setup(null).service.statsSummary('u1')).toBeNull()
  })

  it('reads the backup time from a cached profile before asking the database', async () => {
    const { service, calls } = setup({ version: USER_STATS_VERSION, backupUpdatedAt: 100 })
    await service.profile('u1')

    await service.statsSummary('u1')

    expect(calls.backupUpdatedAt).toBe(0)
  })
})

describe('users service username lookup', () => {
  function setup(holders: Record<string, string>) {
    const redis = fakeRedis()
    const profiles: Record<string, string> = Object.fromEntries(Object.entries(holders).map(([name, id]) => [id, name]))
    const calls = { findIdByUsername: 0 }
    const repository = {
      async findIdByUsername(username: string) {
        calls.findIdByUsername++
        return holders[username] ?? null
      },
      async findProfile(id: string) {
        const username = profiles[id]
        return username ? { _id: id, name: username, username, image: '' } : null
      }
    } as unknown as UsersRepository
    const service = createUsersService({
      repository,
      profileCache: createProfileCache(redis.provider),
      statsCache: createStatsCache(redis.provider),
      handleCache: createHandleCache(redis.provider),
      achievements: { grantedKeys: async () => [], revoke: async () => 0 }
    })
    return { service, redis, calls, holders, profiles }
  }

  it('asks the database once per username and answers from the cache after that', async () => {
    const { service, redis, calls } = setup({ ana: 'u1' })

    expect(await service.idForUsername('ana')).toBe('u1')
    expect(await service.idForUsername('ana')).toBe('u1')
    expect(calls.findIdByUsername).toBe(1)
    expect(redis.strings.get('user:handle:ana')).toBe('u1')
  })

  it('never caches a username nobody holds', async () => {
    const { service, redis } = setup({})

    expect(await service.idForUsername('ghost')).toBeNull()
    expect(redis.strings.has('user:handle:ghost')).toBe(false)
  })

  it('rechecks the database when the cached holder renamed or left', async () => {
    const { service, redis, calls, holders, profiles } = setup({ ana: 'u1' })
    await service.idForUsername('ana')

    delete holders.ana
    holders.ana = 'u2'
    profiles.u1 = 'ana_b'
    profiles.u2 = 'ana'
    redis.strings.delete('user:profile:u1')

    expect(await service.idForUsername('ana')).toBe('u2')
    expect(calls.findIdByUsername).toBe(2)
    expect(redis.strings.get('user:handle:ana')).toBe('u2')
  })
})
