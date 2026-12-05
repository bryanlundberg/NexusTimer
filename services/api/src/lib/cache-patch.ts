import type { RedisClientType } from 'redis'

const COMPARE_AND_SET = `
if redis.call('GET', KEYS[1]) == ARGV[1] then
  redis.call('SET', KEYS[1], ARGV[2], 'KEEPTTL')
  return 1
end
redis.call('DEL', KEYS[1])
return 0
`

export type PatchResult = 'patched' | 'absent' | 'dropped'

export async function patchJson<T>(
  redis: () => Promise<RedisClientType>,
  key: string,
  change: (current: T) => T
): Promise<PatchResult> {
  let client: RedisClientType | null = null
  try {
    client = await redis()
    const raw = await client.get(key)
    if (raw == null) return 'absent'

    const next = JSON.stringify(change(JSON.parse(raw) as T))
    const swapped = await client.eval(COMPARE_AND_SET, { keys: [key], arguments: [raw, next] })
    return swapped === 1 ? 'patched' : 'dropped'
  } catch (error) {
    await client?.del(key).catch(() => {})
    throw error
  }
}
