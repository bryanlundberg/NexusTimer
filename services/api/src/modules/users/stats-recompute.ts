import { USER_STATS_VERSION } from '@nexustimer/contracts'
import { computeUserStats, isValidTimezone, prepareBackupCubes } from '@nexustimer/stats'
import type { BackupRow, StatsRecomputeRepository, StoredStats } from './stats-recompute.repository'
import type { StatsSnapshot } from './users.repository'

const CONCURRENCY = 5
const DEFAULT_STATS_TIMEZONE = 'UTC'

export type RecomputeOutcome = 'rebuilt' | 'fresh' | 'no-backup'

export type RecomputeUserResult = { userId: string; ms: number } & ({ outcome: RecomputeOutcome } | { error: string })

export type RecomputeBatchResult = {
  processed: number
  rebuilt: number
  fresh: number
  failed: { userId: string; error: string }[]
  nextCursor: string | null
}

export type StatsRecompute = {
  countWithBackup(): Promise<number>
  user(userId: string): Promise<RecomputeOutcome | null>
  batch(options: {
    cursor?: string
    limit: number
    force: boolean
    onUser?: (result: RecomputeUserResult) => void
  }): Promise<RecomputeBatchResult>
}

type StatsRecomputeDeps = {
  repository: StatsRecomputeRepository
  saveStats(userId: string, stats: StatsSnapshot): Promise<void>
}

export function createStatsRecompute({ repository, saveStats }: StatsRecomputeDeps): StatsRecompute {
  async function rebuild(row: BackupRow, stored: StoredStats | undefined, force: boolean): Promise<RecomputeOutcome> {
    if (!row.backup) return 'no-backup'

    const { url, updatedAt } = row.backup
    const fresh = stored?.version === USER_STATS_VERSION && stored.backupUpdatedAt === updatedAt
    if (fresh && !force) return 'fresh'

    const response = await fetch(url)
    if (!response.ok) throw new Error(`Backup download failed: HTTP ${response.status}`)

    const timezone = stored?.timezone && isValidTimezone(stored.timezone) ? stored.timezone : DEFAULT_STATS_TIMEZONE
    const summary = computeUserStats(prepareBackupCubes(await response.json()), timezone)
    await saveStats(row.id, { version: USER_STATS_VERSION, backupUpdatedAt: updatedAt, summary })
    return 'rebuilt'
  }

  return {
    countWithBackup: () => repository.countWithBackup(),

    async user(userId) {
      const row = await repository.backupOf(userId)
      if (!row) return null

      const stored = await repository.storedStats([row.id])
      return rebuild(row, stored.get(row.id), true)
    },

    async batch({ cursor, limit, force, onUser }) {
      const rows = await repository.backupsAfter(cursor, limit)
      const stored = await repository.storedStats(rows.map((row) => row.id))
      const result: RecomputeBatchResult = {
        processed: rows.length,
        rebuilt: 0,
        fresh: 0,
        failed: [],
        nextCursor: null
      }

      for (let start = 0; start < rows.length; start += CONCURRENCY) {
        await Promise.all(
          rows.slice(start, start + CONCURRENCY).map(async (row) => {
            const startedAt = Date.now()
            try {
              const outcome = await rebuild(row, stored.get(row.id), force)
              if (outcome === 'rebuilt') result.rebuilt++
              else if (outcome === 'fresh') result.fresh++
              onUser?.({ userId: row.id, outcome, ms: Date.now() - startedAt })
            } catch (error) {
              const message = error instanceof Error ? error.message : String(error)
              result.failed.push({ userId: row.id, error: message })
              onUser?.({ userId: row.id, error: message, ms: Date.now() - startedAt })
            }
          })
        )
      }

      result.nextCursor = rows.length === limit ? rows[rows.length - 1]!.id : null
      return result
    }
  }
}
