import type { FriendsResponse, RelationshipStatus } from '@/entities/friendship/model/types'

export type Friendship = {
  status: Extract<RelationshipStatus, 'none' | 'friends' | 'pending_in' | 'pending_out'>
  since?: string
}

export function friendshipOf({ friends, incoming, outgoing }: FriendsResponse, userId: string): Friendship {
  const friend = friends.find(({ user }) => user._id === userId)
  if (friend) return { status: 'friends', since: friend.since }
  if (incoming.some(({ user }) => user._id === userId)) return { status: 'pending_in' }
  if (outgoing.some(({ user }) => user._id === userId)) return { status: 'pending_out' }
  return { status: 'none' }
}
