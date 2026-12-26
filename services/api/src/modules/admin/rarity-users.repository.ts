import { type RarityUsersPage, withPlusAchievement } from '@nexustimer/contracts'
import { Types } from 'mongoose'
import { UserAchievementModel } from '../achievements/achievements.model'
import { UserModel } from '../users/users.model'

type RawUser = { _id: Types.ObjectId; createdAt: Date; backup?: { url?: string | null } | null; plus?: object | null }
type RawGrant = { userId: Types.ObjectId; key: string }

export type RarityUsersRepository = {
  page(after: string | undefined, limit: number): Promise<RarityUsersPage>
}

export const rarityUsersRepository: RarityUsersRepository = {
  async page(after, limit) {
    const [registeredUsers, rows] = await Promise.all([
      UserModel.countDocuments(),
      UserModel.find(after ? { _id: { $gt: new Types.ObjectId(after) } } : {}, {
        _id: 1,
        createdAt: 1,
        backup: 1,
        plus: 1
      })
        .sort({ _id: 1 })
        .limit(limit)
        .lean<RawUser[]>()
    ])

    const grants = await UserAchievementModel.find(
      { userId: { $in: rows.map((row) => row._id) } },
      { userId: 1, key: 1, _id: 0 }
    ).lean<RawGrant[]>()

    const grantedByUser = new Map<string, string[]>()
    for (const { userId, key } of grants) {
      const id = String(userId)
      grantedByUser.set(id, [...(grantedByUser.get(id) ?? []), key])
    }

    return {
      registeredUsers,
      users: rows.map((row) => ({
        id: String(row._id),
        createdAt: new Date(row.createdAt).toISOString(),
        backupUrl: row.backup?.url ?? null,
        granted: withPlusAchievement(grantedByUser.get(String(row._id)) ?? [], !!row.plus)
      })),
      nextCursor: rows.length === limit ? String(rows[rows.length - 1]!._id) : null
    }
  }
}
