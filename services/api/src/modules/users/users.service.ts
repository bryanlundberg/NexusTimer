import {
  type CurrentBackup,
  type FriendUser,
  type Plus,
  PLUS_ACHIEVEMENT_KEY,
  type PrivacySettings,
  type ProfileStyle,
  type PublicProfile,
  type PublicUser,
  resolvePrivacy,
  type UpdatePrivacyInput,
  type UpdateProfileInput,
  USER_STATS_VERSION,
  type UserProfileResponse,
  type UserStatsSummary,
  withPlusAchievement
} from '@nexustimer/contracts'
import type { AchievementsService } from '../achievements/achievements.service'
import type { HandleCache } from './handle.cache'
import type { ProfileCache, StatsCache } from './users.cache'
import type { AccountSummary, ListedUser, ProfileUpdate, StatsSnapshot, UsersRepository } from './users.repository'

export type UsersListQuery = { name: string; country: string; page: number; excludeIds: string[] }
export type MailContact = { name: string; email: string | null; privacy: PrivacySettings }
export type StatsLookup = { summary: UserStatsSummary; pending: boolean } | null

export type UsersService = {
  publicProfiles(ids: string[]): Promise<Map<string, PublicUser>>
  profile(id: string): Promise<UserProfileResponse | null>
  idForUsername(username: string): Promise<string | null>
  updateProfile(id: string, input: UpdateProfileInput): Promise<PublicProfile | null>
  list(query: UsersListQuery, perPage: number): Promise<{ users: ListedUser[]; total: number }>
  privacy(id: string): Promise<PrivacySettings>
  privacyMap(ids: string[]): Promise<Map<string, PrivacySettings>>
  updatePrivacy(id: string, input: UpdatePrivacyInput): Promise<PrivacySettings>
  statsSummary(id: string): Promise<StatsLookup>
  exists(id: string): Promise<boolean>
  friendUsers(ids: string[], withProfile?: boolean): Promise<Map<string, FriendUser>>
  mailContact(id: string): Promise<MailContact | null>
  backup(id: string): Promise<CurrentBackup | null>
  setBackup(id: string, backup: CurrentBackup | null): Promise<boolean>
  setImage(id: string, url: string): Promise<boolean>
  saveStats(id: string, stats: StatsSnapshot): Promise<'saved' | 'stale'>
  setWca(id: string, wca: { wcaId: string; verifiedAt: number } | null): Promise<'saved' | 'taken'>
  saveStyle(id: string, style: ProfileStyle | null): Promise<boolean>
  grantPlus(id: string, since: number): Promise<Plus | null>
  revokePlus(id: string): Promise<boolean>
  findByEmail(email: string): Promise<AccountSummary | null>
  forgetProfile(id: string): Promise<void>
  forgetCaches(id: string): Promise<void>
}

type UsersDeps = {
  repository: UsersRepository
  profileCache: ProfileCache
  statsCache: StatsCache
  handleCache?: HandleCache
  achievements: Pick<AchievementsService, 'grantedKeys' | 'revoke'>
}

export function buildProfileUpdate(input: Record<string, unknown>): ProfileUpdate | null {
  const $set: Record<string, unknown> = {}
  const $unset: Record<string, ''> = {}

  for (const [key, value] of Object.entries(input)) {
    if (value === undefined) continue
    if (value === null || (Array.isArray(value) && value.length === 0)) $unset[key] = ''
    else $set[key] = value
  }

  const update: ProfileUpdate = {}
  if (Object.keys($set).length) update.$set = $set
  if (Object.keys($unset).length) update.$unset = $unset
  return update.$set || update.$unset ? update : null
}

const isFresh = (stats: StatsSnapshot | null, backupUpdatedAt: number | undefined): stats is StatsSnapshot =>
  !!stats && stats.version === USER_STATS_VERSION && stats.backupUpdatedAt === backupUpdatedAt

const isPrevious = (stats: StatsSnapshot | null, backupUpdatedAt: number | undefined): stats is StatsSnapshot =>
  !!stats &&
  stats.version === USER_STATS_VERSION &&
  backupUpdatedAt !== undefined &&
  stats.backupUpdatedAt !== undefined &&
  stats.backupUpdatedAt < backupUpdatedAt

export function createUsersService({
  repository,
  profileCache,
  statsCache,
  handleCache,
  achievements
}: UsersDeps): UsersService {
  async function privacy(id: string) {
    return resolvePrivacy((await repository.privacy([id])).get(id))
  }

  async function profile(id: string) {
    const cached = await profileCache.get(id)
    if (cached) return cached

    const found = await repository.findProfile(id)
    if (!found) return null

    const grantedAchievements = withPlusAchievement(await achievements.grantedKeys(id), !!found.plus)
    const withAchievements = { ...found, grantedAchievements }
    await profileCache.set(id, withAchievements)
    return withAchievements
  }

  async function currentBackupUpdatedAt(id: string) {
    const cached = await profileCache.get(id)
    if (cached) return cached.backup?.updatedAt
    return repository.backupUpdatedAt(id)
  }

  return {
    async publicProfiles(ids) {
      const unique = [...new Set(ids)]
      const profiles = await profileCache.getMany(unique)
      const missing = unique.filter((id) => !profiles.has(id))

      for (const user of await repository.findPublicProfiles(missing)) profiles.set(user._id, user)
      return profiles
    },

    profile,

    async idForUsername(username) {
      const cached = await handleCache?.get(username)
      if (cached) {
        if ((await profile(cached))?.username === username) return cached
        await handleCache?.drop(username)
      }

      const id = await repository.findIdByUsername(username)
      if (id) await handleCache?.set(username, id)
      return id
    },

    async updateProfile(id, input) {
      const updated = await repository.updateProfile(id, buildProfileUpdate(input))
      if (updated)
        await profileCache.patch(id, (cached) => ({ ...updated, grantedAchievements: cached.grantedAchievements }))
      else await profileCache.invalidate(id)
      return updated
    },

    list: ({ name, country, page, excludeIds }, perPage) =>
      repository.list({ name, country, page, excludeIds, perPage }),

    privacy,

    async privacyMap(ids) {
      const unique = [...new Set(ids)]
      const stored = await repository.privacy(unique)
      return new Map(unique.map((id) => [id, resolvePrivacy(stored.get(id))]))
    },

    async updatePrivacy(id, input) {
      await repository.updatePrivacy(id, input)
      return privacy(id)
    },

    async statsSummary(id) {
      const [backupUpdatedAt, cached] = await Promise.all([currentBackupUpdatedAt(id), statsCache.get(id)])
      if (isFresh(cached, backupUpdatedAt)) return { summary: cached.summary, pending: false }

      const snapshot = await repository.statsSnapshot(id)
      if (isFresh(snapshot, backupUpdatedAt)) {
        await statsCache.set(id, snapshot)
        return { summary: snapshot.summary, pending: false }
      }

      const candidates: (StatsSnapshot | null)[] = [cached, snapshot]
      const previous = candidates.find((stats) => isPrevious(stats, backupUpdatedAt))
      return previous ? { summary: previous.summary, pending: true } : null
    },

    exists: (id) => repository.exists(id),

    async friendUsers(ids, withProfile = false) {
      if (ids.length === 0) return new Map()
      const users = await repository.findFriendUsers(ids, withProfile)
      return new Map(users.map((user) => [user._id, user]))
    },

    async mailContact(id) {
      const contact = await repository.findContact(id)
      return contact ? { name: contact.name, email: contact.email, privacy: resolvePrivacy(contact.privacy) } : null
    },

    backup: (id) => repository.findBackup(id),

    async setBackup(id, backup) {
      const found = await repository.setBackup(id, backup)
      if (found) await profileCache.patch(id, ({ backup: _, ...cached }) => (backup ? { ...cached, backup } : cached))
      else await profileCache.invalidate(id)
      return found
    },

    async setImage(id, url) {
      const found = await repository.setImage(id, url)
      if (found) await profileCache.patch(id, (cached) => ({ ...cached, image: url }))
      else await profileCache.invalidate(id)
      return found
    },

    async saveStats(id, stats) {
      const result = await repository.saveStats(id, stats)
      if (result === 'saved') await statsCache.set(id, stats)
      return result
    },

    findByEmail: (email) => repository.findAccountByEmail(email),

    forgetProfile: (id) => profileCache.invalidate(id),

    async forgetCaches(id) {
      await Promise.all([profileCache.invalidate(id), statsCache.invalidate(id)])
    },

    async setWca(id, wca) {
      const result = await repository.setWca(id, wca)
      if (result === 'saved') {
        await profileCache.patch(id, ({ wcaId: _, wcaVerifiedAt: __, ...cached }) =>
          wca ? { ...cached, wcaId: wca.wcaId, wcaVerifiedAt: wca.verifiedAt } : cached
        )
      }
      return result
    },

    async saveStyle(id, style) {
      const saved = await repository.setProfileStyle(id, style)
      if (saved)
        await profileCache.patch(id, ({ profileStyle: _, ...cached }) =>
          style ? { ...cached, profileStyle: style } : cached
        )
      return saved
    },

    async grantPlus(id, since) {
      const plus = await repository.grantPlus(id, since)
      await profileCache.invalidate(id)
      return plus
    },

    async revokePlus(id) {
      await achievements.revoke(id, PLUS_ACHIEVEMENT_KEY)
      const removed = await repository.revokePlus(id)
      await profileCache.invalidate(id)
      return removed
    }
  }
}
