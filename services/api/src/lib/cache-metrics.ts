import { logger } from './logger'

const FLUSH_INTERVAL_MS = 15 * 60 * 1000

type Counts = { hit: number; miss: number }

const counts = new Map<string, Counts>()

export function trackCache(name: string, hit: boolean) {
  const entry = counts.get(name) ?? { hit: 0, miss: 0 }
  if (hit) entry.hit++
  else entry.miss++
  counts.set(name, entry)
}

export function takeCacheCounts() {
  const snapshot = Object.fromEntries(
    [...counts].map(([name, { hit, miss }]) => [name, { hit, miss, rate: Math.round((hit / (hit + miss)) * 100) }])
  )
  counts.clear()
  return snapshot
}

export function startCacheMetrics(intervalMs = FLUSH_INTERVAL_MS) {
  const timer = setInterval(() => {
    if (counts.size > 0) logger.info('cache hits', { caches: takeCacheCounts() })
  }, intervalMs)
  timer.unref()
  return () => clearInterval(timer)
}

function record(name: string, args: unknown[], result: unknown) {
  if (result instanceof Map && Array.isArray(args[0])) {
    const asked = new Set(args[0]).size
    for (let i = 0; i < asked; i++) trackCache(name, i < result.size)
  } else {
    trackCache(name, result != null)
  }
}

export function tracked<T extends object>(name: string, cache: T): T {
  return new Proxy(cache, {
    get(target, property, receiver) {
      const value = Reflect.get(target, property, receiver)
      if (typeof value !== 'function' || typeof property !== 'string' || !property.startsWith('get')) return value
      return async (...args: unknown[]) => {
        const result = await value.apply(target, args)
        record(`${name}.${property}`, args, result)
        return result
      }
    }
  })
}
