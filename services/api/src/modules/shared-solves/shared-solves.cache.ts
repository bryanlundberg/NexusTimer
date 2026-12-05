import type { MySharedIds, SharedSolvesPage } from '@nexustimer/contracts'
import type { RedisClientType } from 'redis'
import { patchJson } from '../../lib/cache-patch'
import { logger, serializeError } from '../../lib/logger'
import type { StoredSharedSolve } from './shared-solves.repository'

const SLUG_TTL_SECONDS = 60 * 60 * 24 * 30
const MISSING_TTL_SECONDS = 60 * 5
const USER_TTL_SECONDS = 60 * 60 * 24 * 7
const MISSING = '__missing__'

const slugKey = (slug: string) => `shared-solve:slug:${slug}`
const listKey = (userId: string) => `shared-solve:list:${userId}`
const idsKey = (userId: string) => `shared-solve:ids:${userId}`

export type SharedSolvesCache = {
  getBySlug(slug: string): Promise<StoredSharedSolve | 'missing' | null>
  primeSlug(slug: string, value: StoredSharedSolve | null): Promise<void>
  getIds(userId: string): Promise<MySharedIds | null>
  primeIds(userId: string, ids: MySharedIds): Promise<void>
  getFirstPage(userId: string): Promise<SharedSolvesPage | null>
  primeFirstPage(userId: string, page: SharedSolvesPage): Promise<void>
  invalidate(userId: string, slugs: string[]): Promise<void>
  added(userId: string, localSolveId: string, slug: string): Promise<void>
  removed(userId: string, slug: string): Promise<void>
}

export function createSharedSolvesCache(redis: () => Promise<RedisClientType>): SharedSolvesCache {
  const warn = (operation: string, error: unknown) =>
    logger.warn('shared solve cache failed', { operation, error: serializeError(error) })

  async function read<T>(key: string, operation: string): Promise<T | typeof MISSING | null> {
    try {
      const raw = await (await redis()).get(key)
      if (raw == null) return null
      return raw === MISSING ? MISSING : (JSON.parse(raw) as T)
    } catch (error) {
      warn(operation, error)
      return null
    }
  }

  async function write(key: string, value: string, ttlSeconds: number, operation: string) {
    try {
      await (await redis()).set(key, value, { EX: ttlSeconds })
    } catch (error) {
      warn(operation, error)
    }
  }

  async function changed(
    userId: string,
    slug: string,
    slugValue: string | null,
    change: (ids: MySharedIds) => MySharedIds
  ) {
    try {
      const client = await redis()
      const batch = client.multi().del(listKey(userId))
      if (slugValue) batch.set(slugKey(slug), slugValue, { EX: MISSING_TTL_SECONDS })
      else batch.del(slugKey(slug))
      await batch.exec()
      await patchJson(redis, idsKey(userId), change)
    } catch (error) {
      warn('changed', error)
      await invalidateAll(userId, [slug])
    }
  }

  async function invalidateAll(userId: string, slugs: string[]) {
    try {
      await (await redis()).del([listKey(userId), idsKey(userId), ...slugs.map(slugKey)])
    } catch (error) {
      warn('invalidate', error)
    }
  }

  return {
    async getBySlug(slug) {
      const cached = await read<StoredSharedSolve>(slugKey(slug), 'getBySlug')
      return cached === MISSING ? 'missing' : cached
    },

    async primeSlug(slug, value) {
      if (value) await write(slugKey(slug), JSON.stringify(value), SLUG_TTL_SECONDS, 'primeSlug')
      else await write(slugKey(slug), MISSING, MISSING_TTL_SECONDS, 'primeSlug')
    },

    async getIds(userId) {
      const cached = await read<MySharedIds>(idsKey(userId), 'getIds')
      return cached === MISSING ? null : cached
    },

    async primeIds(userId, ids) {
      await write(idsKey(userId), JSON.stringify(ids), USER_TTL_SECONDS, 'primeIds')
    },

    async getFirstPage(userId) {
      const cached = await read<SharedSolvesPage>(listKey(userId), 'getFirstPage')
      return cached === MISSING ? null : cached
    },

    async primeFirstPage(userId, page) {
      await write(listKey(userId), JSON.stringify(page), USER_TTL_SECONDS, 'primeFirstPage')
    },

    invalidate: invalidateAll,

    added: (userId, localSolveId, slug) => changed(userId, slug, null, (ids) => ({ ...ids, [localSolveId]: slug })),

    removed: (userId, slug) =>
      changed(userId, slug, MISSING, (ids) =>
        Object.fromEntries(Object.entries(ids).filter(([, value]) => value !== slug))
      )
  }
}
