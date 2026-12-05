import { describe, expect, it } from 'vitest'
import { patchJson } from '../src/lib/cache-patch'
import { fakeRedis } from './fake-redis'

const KEY = 'user:profile:u1'

describe('patchJson', () => {
  it('leaves a missing key missing', async () => {
    const redis = fakeRedis()

    expect(await patchJson(redis.provider, KEY, () => ({ name: 'Ana' }))).toBe('absent')
    expect(redis.strings.has(KEY)).toBe(false)
  })

  it('rewrites the value and keeps its ttl', async () => {
    const redis = fakeRedis()
    redis.strings.set(KEY, JSON.stringify({ name: 'Ana', image: 'a.png' }))
    redis.ttls.set(KEY, 600)

    const result = await patchJson<{ name: string; image: string }>(redis.provider, KEY, (cached) => ({
      ...cached,
      image: 'b.png'
    }))

    expect(result).toBe('patched')
    expect(JSON.parse(redis.strings.get(KEY)!)).toEqual({ name: 'Ana', image: 'b.png' })
    expect(redis.ttls.get(KEY)).toBe(600)
  })

  it('drops the key when another write landed in between', async () => {
    const redis = fakeRedis()
    redis.strings.set(KEY, JSON.stringify({ name: 'Ana' }))

    const result = await patchJson<{ name: string }>(redis.provider, KEY, (cached) => {
      redis.strings.set(KEY, JSON.stringify({ name: 'Bea' }))
      return { ...cached, name: 'Ana B' }
    })

    expect(result).toBe('dropped')
    expect(redis.strings.has(KEY)).toBe(false)
  })

  it('drops the key and rethrows when the change fails', async () => {
    const redis = fakeRedis()
    redis.strings.set(KEY, 'not json')

    await expect(patchJson(redis.provider, KEY, (cached) => cached)).rejects.toThrow()
    expect(redis.strings.has(KEY)).toBe(false)
  })
})
