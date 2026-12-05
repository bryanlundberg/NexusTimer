import type { RedisClientType } from 'redis'
import { logger, serializeError } from '../../lib/logger'

const TTL_SECONDS = 60 * 60 * 24 * 30

const handleKey = (username: string) => `user:handle:${username}`

const warn = (operation: string, error: unknown) =>
  logger.warn('users cache failed', { operation, error: serializeError(error) })

export type HandleCache = {
  get(username: string): Promise<string | null>
  set(username: string, userId: string): Promise<void>
  drop(username: string): Promise<void>
}

export function createHandleCache(redis: () => Promise<RedisClientType>): HandleCache {
  return {
    async get(username) {
      try {
        return await (await redis()).get(handleKey(username))
      } catch (error) {
        warn('handle.get', error)
        return null
      }
    },

    async set(username, userId) {
      try {
        await (await redis()).set(handleKey(username), userId, { EX: TTL_SECONDS })
      } catch (error) {
        warn('handle.set', error)
      }
    },

    async drop(username) {
      try {
        await (await redis()).del(handleKey(username))
      } catch (error) {
        warn('handle.drop', error)
      }
    }
  }
}
