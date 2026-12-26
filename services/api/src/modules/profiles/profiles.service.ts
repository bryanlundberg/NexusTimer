import {
  canViewStats,
  isObjectId,
  normalizeUsername,
  type PublicProfile,
  resolvePrivacy,
  type SharedSolvesPage,
  type UpdateProfileInput,
  type UserLearnedResponse,
  type UserPageResponse,
  type UserProfileResponse,
  USERS_PAGE_SIZE,
  type UsersListResponse,
  type UserStatsResponse,
  usernameIssue
} from '@nexustimer/contracts'
import { EMPTY_SHARED_SOLVES_PAGE, type SharedSolvesService } from '../shared-solves/shared-solves.service'
import type { SocialService } from '../social/social.service'
import type { TrainerService } from '../trainer/trainer.service'
import { visibleStyle } from '../users/public-user'
import type { UsersService } from '../users/users.service'

export type ProfilesListQuery = { name: string; country: string; page: number }

export type ProfilesService = {
  list(query: ProfilesListQuery, viewerId: string | null): Promise<UsersListResponse>
  profile(id: string, viewerId: string | null): Promise<UserProfileResponse | null>
  page(handle: string, viewerId: string | null): Promise<UserPageResponse | null>
  update(id: string, input: UpdateProfileInput): Promise<PublicProfile | null>
  learned(id: string, viewerId: string | null): Promise<UserLearnedResponse>
  stats(id: string, viewerId: string | null): Promise<UserStatsResponse>
  sharedSolves(id: string, viewerId: string | null, cursor: string | null): Promise<SharedSolvesPage>
}

type ProfilesDeps = {
  users: Pick<UsersService, 'profile' | 'idForUsername' | 'updateProfile' | 'list' | 'privacy' | 'statsSummary'>
  social: Pick<SocialService, 'blockedEitherWay' | 'friendIds' | 'areFriends'>
  trainer: Pick<TrainerService, 'learnedSummary'>
  sharedSolves: Pick<SharedSolvesService, 'userPage'>
}

function withoutOwnerFields<T extends PublicProfile>(profile: T): T {
  const { backup, usernameChangedAt: _, plus, profileStyle, ...rest } = profile
  return {
    ...rest,
    ...visibleStyle({ plus, profileStyle }),
    ...(backup ? { backup: { updatedAt: backup.updatedAt } } : {})
  } as T
}

export function withoutStats<T extends PublicProfile>(profile: T): T & { statsHidden: true } {
  return { ...withoutOwnerFields(profile), statsHidden: true }
}

function forViewer<T extends PublicProfile>(profile: T, viewerId: string | null, statsVisible: boolean) {
  if (profile._id === viewerId) return profile
  return statsVisible ? withoutOwnerFields(profile) : withoutStats(profile)
}

export function createProfilesService({ users, social, trainer, sharedSolves }: ProfilesDeps): ProfilesService {
  async function statsVisibleTo(ownerId: string, viewerId: string | null) {
    if (viewerId === ownerId) return true
    const { statsVisibility } = await users.privacy(ownerId)
    if (statsVisibility === 'everyone') return true
    if (statsVisibility === 'nobody' || !viewerId) return false
    return social.areFriends(viewerId, ownerId)
  }

  async function statsOf(id: string): Promise<UserStatsResponse> {
    const lookup = await users.statsSummary(id)
    if (!lookup) return { stats: null }
    return lookup.pending ? { stats: lookup.summary, pending: true } : { stats: lookup.summary }
  }

  async function resolveId(idOrUsername: string) {
    if (isObjectId(idOrUsername)) return idOrUsername
    const username = normalizeUsername(idOrUsername)
    return usernameIssue(username) === null ? users.idForUsername(username) : null
  }

  return {
    async list({ name, country, page }, viewerId) {
      const [hiddenIds, friendIds] = viewerId
        ? await Promise.all([social.blockedEitherWay(viewerId), social.friendIds(viewerId)])
        : [[], []]

      const { users: listed, total } = await users.list({ name, country, page, excludeIds: hiddenIds }, USERS_PAGE_SIZE)
      const friends = new Set(friendIds)
      const events = listed.map(({ profile, privacy }) =>
        forViewer(
          profile,
          viewerId,
          canViewStats(resolvePrivacy(privacy).statsVisibility, profile._id, viewerId, friends.has(profile._id))
        )
      )

      return { events, page, pages: Math.ceil(total / USERS_PAGE_SIZE), docs: total }
    },

    async profile(idOrUsername, viewerId) {
      const id = await resolveId(idOrUsername)
      if (!id) return null
      const profile = await users.profile(id)
      if (!profile) return null
      return forViewer(profile, viewerId, await statsVisibleTo(id, viewerId))
    },

    async page(handle, viewerId) {
      const id = await resolveId(handle)
      if (!id) return null

      const [profile, statsVisible, shared] = await Promise.all([
        users.profile(id),
        statsVisibleTo(id, viewerId),
        sharedSolves.userPage(id, viewerId, null)
      ])
      if (!profile) return null

      const [stats, learned]: [UserStatsResponse, UserLearnedResponse] = statsVisible
        ? await Promise.all([statsOf(id), trainer.learnedSummary(id)])
        : [
            { stats: null, hidden: true },
            { total: 0, methods: [], hidden: true }
          ]

      return { profile: forViewer(profile, viewerId, statsVisible), stats, learned, sharedSolves: shared }
    },

    update: (id, input) => users.updateProfile(id, input),

    async learned(id, viewerId) {
      if (!isObjectId(id)) return { total: 0, methods: [] }
      if (!(await statsVisibleTo(id, viewerId))) return { total: 0, methods: [], hidden: true }
      return trainer.learnedSummary(id)
    },

    async stats(id, viewerId) {
      if (!isObjectId(id)) return { stats: null }
      if (!(await statsVisibleTo(id, viewerId))) return { stats: null, hidden: true }
      return statsOf(id)
    },

    async sharedSolves(id, viewerId, cursor) {
      if (!isObjectId(id)) return EMPTY_SHARED_SOLVES_PAGE
      return sharedSolves.userPage(id, viewerId, cursor)
    }
  }
}
