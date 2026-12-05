import type { RedisClientType } from 'redis'
import { logger, serializeError } from '../../lib/logger'

const TTL_SECONDS = 60 * 60 * 24 * 7
const SENTINEL = '__init__'

const friendsKey = (userId: string) => `friends:${userId}`

export type FriendsCache = {
  get(userId: string): Promise<string[] | null>
  prime(userId: string, friendIds: string[]): Promise<void>
  invalidate(...userIds: string[]): Promise<void>
  link(userId: string, otherId: string): Promise<void>
  unlink(userId: string, otherId: string): Promise<void>
}

export function createFriendsCache(redis: () => Promise<RedisClientType>): FriendsCache {
  const warn = (operation: string, error: unknown) =>
    logger.warn('friends cache failed', { operation, error: serializeError(error) })

  async function invalidate(...userIds: string[]) {
    if (userIds.length === 0) return
    try {
      await (await redis()).del(userIds.map(friendsKey))
    } catch (error) {
      warn('invalidate', error)
    }
  }

  async function update(userId: string, otherId: string, linked: boolean) {
    try {
      const client = await redis()
      for (const [owner, member] of [
        [userId, otherId],
        [otherId, userId]
      ] as const) {
        const key = friendsKey(owner)
        if (!(await client.sIsMember(key, SENTINEL))) continue
        if (linked) await client.sAdd(key, member)
        else await client.sRem(key, member)
      }
    } catch (error) {
      warn(linked ? 'link' : 'unlink', error)
      await invalidate(userId, otherId)
    }
  }

  return {
    async get(userId) {
      try {
        const members = await (await redis()).sMembers(friendsKey(userId))
        if (!members.includes(SENTINEL)) return null
        return members.filter((member) => member !== SENTINEL)
      } catch (error) {
        warn('get', error)
        return null
      }
    },

    async prime(userId, friendIds) {
      try {
        const key = friendsKey(userId)
        await (
          await redis()
        )
          .multi()
          .del(key)
          .sAdd(key, [SENTINEL, ...friendIds])
          .expire(key, TTL_SECONDS)
          .exec()
      } catch (error) {
        warn('prime', error)
      }
    },

    invalidate,
    link: (userId, otherId) => update(userId, otherId, true),
    unlink: (userId, otherId) => update(userId, otherId, false)
  }
}
