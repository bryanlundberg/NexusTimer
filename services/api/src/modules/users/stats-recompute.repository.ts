import { Types } from 'mongoose'
import { UserStatsModel } from './user-stats.model'
import { UserModel } from './users.model'

export type BackupRow = { id: string; backup: { url: string; updatedAt: number } | null }
export type StoredStats = { version: number; backupUpdatedAt: number; timezone?: string }

export type StatsRecomputeRepository = {
  countWithBackup(): Promise<number>
  backupsAfter(cursor: string | undefined, limit: number): Promise<BackupRow[]>
  backupOf(userId: string): Promise<BackupRow | null>
  storedStats(userIds: string[]): Promise<Map<string, StoredStats>>
}

type RawUser = { _id: Types.ObjectId; backup?: { url?: string | null; updatedAt?: number | null } | null }
type RawStats = { user: Types.ObjectId; version: number; backupUpdatedAt: number; summary?: { timezone?: string } }

const WITH_BACKUP = { 'backup.url': { $exists: true, $ne: null } }

const toRow = ({ _id, backup }: RawUser): BackupRow => ({
  id: String(_id),
  backup: backup?.url && typeof backup.updatedAt === 'number' ? { url: backup.url, updatedAt: backup.updatedAt } : null
})

export const statsRecomputeRepository: StatsRecomputeRepository = {
  countWithBackup: () => UserModel.countDocuments(WITH_BACKUP),

  async backupsAfter(cursor, limit) {
    const rows = await UserModel.find(
      { ...WITH_BACKUP, ...(cursor && { _id: { $gt: new Types.ObjectId(cursor) } }) },
      { _id: 1, backup: 1 }
    )
      .sort({ _id: 1 })
      .limit(limit)
      .lean<RawUser[]>()
    return rows.map(toRow)
  },

  async backupOf(userId) {
    const row = await UserModel.findById(userId, { _id: 1, backup: 1 }).lean<RawUser>()
    return row ? toRow(row) : null
  },

  async storedStats(userIds) {
    const docs = await UserStatsModel.find(
      { user: { $in: userIds } },
      { user: 1, version: 1, backupUpdatedAt: 1, 'summary.timezone': 1, _id: 0 }
    ).lean<RawStats[]>()
    return new Map(
      docs.map((doc) => [
        String(doc.user),
        { version: doc.version, backupUpdatedAt: doc.backupUpdatedAt, timezone: doc.summary?.timezone }
      ])
    )
  }
}
