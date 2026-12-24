import type { FriendEntry, FriendUser } from '@/entities/friendship/model/types'

const normalize = (value: string) => value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

export function matchesUser(user: Pick<FriendUser, 'name'> & { username?: string }, query: string): boolean {
  const term = normalize(query.trim()).replace(/^@/, '')
  if (!term) return true
  return [user.name, user.username ?? ''].some((value) => normalize(value).includes(term))
}

const RANK: Record<string, number> = { online: 0, busy: 1, away: 2 }

export function sortByPresence(friends: FriendEntry[], stateOf: (userId: string) => string): FriendEntry[] {
  const rank = (entry: FriendEntry) => RANK[stateOf(entry.user._id)] ?? 3
  return [...friends].sort((a, b) => rank(a) - rank(b) || a.user.name.localeCompare(b.user.name))
}
