import { describe, expect, it } from 'vitest'
import { takeCacheCounts, tracked } from '../src/lib/cache-metrics'

describe('cache metrics', () => {
  it('counts hits and misses of every get, per requested id for batch reads', async () => {
    takeCacheCounts()
    const cache = tracked('demo', {
      get: async (key: string) => (key === 'hit' ? 'value' : null),
      getMany: async (ids: string[]) => new Map(ids.filter((id) => id === 'a').map((id) => [id, id])),
      set: async () => {}
    })

    await cache.get('hit')
    await cache.get('miss')
    await cache.getMany(['a', 'b', 'c'])
    await cache.set()

    expect(takeCacheCounts()).toEqual({
      'demo.get': { hit: 1, miss: 1, rate: 50 },
      'demo.getMany': { hit: 1, miss: 2, rate: 33 }
    })
    expect(takeCacheCounts()).toEqual({})
  })
})
