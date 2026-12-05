import { USER_STATS_VERSION } from '@nexustimer/contracts'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { BackupRow, StatsRecomputeRepository, StoredStats } from '../src/modules/users/stats-recompute.repository'
import { createStatsRecompute } from '../src/modules/users/stats-recompute'

const ids = ['64b7f0c2a1b2c3d4e5f60701', '64b7f0c2a1b2c3d4e5f60702', '64b7f0c2a1b2c3d4e5f60703']

const row = (id: string, updatedAt = 100): BackupRow => ({ id, backup: { url: `https://b2/${id}`, updatedAt } })
const stored = (backupUpdatedAt = 100, timezone = 'Asia/Tokyo'): StoredStats => ({
  version: USER_STATS_VERSION,
  backupUpdatedAt,
  timezone
})

function setup({ rows = [] as BackupRow[], stats = {} as Record<string, StoredStats> } = {}) {
  const repository = {
    countWithBackup: vi.fn(async () => rows.length),
    backupsAfter: vi.fn<StatsRecomputeRepository['backupsAfter']>(async (_, limit) => rows.slice(0, limit)),
    backupOf: vi.fn(async (userId: string) => rows.find((candidate) => candidate.id === userId) ?? null),
    storedStats: vi.fn(
      async (userIds: string[]) => new Map(userIds.flatMap((id) => (stats[id] ? [[id, stats[id]]] : [])))
    )
  } satisfies StatsRecomputeRepository
  const saveStats = vi.fn(async () => {})
  return { recompute: createStatsRecompute({ repository, saveStats }), repository, saveStats }
}

const failingFor = (id: string) =>
  vi.fn(async (url: string) =>
    url.endsWith(id) ? new Response('gone', { status: 404 }) : new Response('[]', { status: 200 })
  )

beforeEach(() => {
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => new Response('[]', { status: 200 }))
  )
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('stats recompute batch', () => {
  it('rebuilds stale summaries, skips fresh ones and keeps the stored timezone', async () => {
    const { recompute, saveStats } = setup({
      rows: [row(ids[0]!, 200), row(ids[1]!, 100)],
      stats: { [ids[0]!]: stored(100), [ids[1]!]: stored(100) }
    })

    const result = await recompute.batch({ limit: 20, force: false })

    expect(result).toEqual({ processed: 2, rebuilt: 1, fresh: 1, failed: [], nextCursor: null })
    expect(saveStats).toHaveBeenCalledOnce()
    expect(saveStats).toHaveBeenCalledWith(ids[0], {
      version: USER_STATS_VERSION,
      backupUpdatedAt: 200,
      summary: expect.objectContaining({ timezone: 'Asia/Tokyo' })
    })
  })

  it('falls back to UTC without a usable stored timezone', async () => {
    const { recompute, saveStats } = setup({ rows: [row(ids[0]!)], stats: { [ids[0]!]: stored(50, 'Not/AZone') } })

    await recompute.batch({ limit: 20, force: false })

    expect(saveStats).toHaveBeenCalledWith(
      ids[0],
      expect.objectContaining({ summary: expect.objectContaining({ timezone: 'UTC' }) })
    )
  })

  it('rebuilds fresh summaries too when forced', async () => {
    const { recompute, saveStats } = setup({
      rows: [row(ids[0]!), row(ids[1]!)],
      stats: { [ids[0]!]: stored(), [ids[1]!]: stored() }
    })

    const result = await recompute.batch({ limit: 20, force: true })

    expect(result.rebuilt).toBe(2)
    expect(saveStats).toHaveBeenCalledTimes(2)
  })

  it('pages after the cursor and returns the next one while pages are full', async () => {
    const { recompute, repository } = setup({ rows: [row(ids[0]!), row(ids[1]!), row(ids[2]!)] })

    const result = await recompute.batch({ cursor: ids[2], limit: 2, force: false })

    expect(repository.backupsAfter).toHaveBeenCalledWith(ids[2], 2)
    expect(result.nextCursor).toBe(ids[1])
  })

  it('reports every user as it finishes and keeps going past failures', async () => {
    vi.stubGlobal('fetch', failingFor(ids[2]!))
    const { recompute } = setup({
      rows: [row(ids[0]!, 200), row(ids[1]!), row(ids[2]!)],
      stats: { [ids[1]!]: stored() }
    })
    const onUser = vi.fn()

    const result = await recompute.batch({ limit: 20, force: false, onUser })

    expect(result.rebuilt).toBe(1)
    expect(result.failed).toEqual([{ userId: ids[2], error: 'Backup download failed: HTTP 404' }])
    const reported = onUser.mock.calls.map(([reportedUser]) => reportedUser)
    expect(reported).toHaveLength(3)
    expect(reported).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ userId: ids[0], outcome: 'rebuilt' }),
        expect.objectContaining({ userId: ids[1], outcome: 'fresh' }),
        expect.objectContaining({ userId: ids[2], error: 'Backup download failed: HTTP 404' })
      ])
    )
    for (const reportedUser of reported) expect(reportedUser.ms).toBeGreaterThanOrEqual(0)
  })
})

describe('stats recompute for one user', () => {
  it('always rebuilds, even an up to date summary', async () => {
    const { recompute, saveStats } = setup({ rows: [row(ids[2]!)], stats: { [ids[2]!]: stored() } })

    expect(await recompute.user(ids[2]!)).toBe('rebuilt')
    expect(saveStats).toHaveBeenCalledOnce()
  })

  it('reports a user without a backup', async () => {
    const { recompute, saveStats } = setup({ rows: [{ id: ids[2]!, backup: null }] })

    expect(await recompute.user(ids[2]!)).toBe('no-backup')
    expect(saveStats).not.toHaveBeenCalled()
  })

  it('returns null for an unknown user', async () => {
    const { recompute } = setup()

    expect(await recompute.user(ids[2]!)).toBeNull()
  })
})
