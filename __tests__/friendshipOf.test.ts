import { describe, expect, it } from 'vitest'
import { friendshipOf } from '@/entities/friendship/lib/friendshipOf'
import type { FriendEntry } from '@/entities/friendship/model/types'

const entry = (id: string, since = '2026-01-01'): FriendEntry => ({
  user: { _id: id, name: id, image: '' } as FriendEntry['user'],
  since
})

const data = { friends: [entry('friend', '2026-03-05')], incoming: [entry('asked-me')], outgoing: [entry('i-asked')] }

describe('friendshipOf', () => {
  it('tells friends since when', () => {
    expect(friendshipOf(data, 'friend')).toEqual({ status: 'friends', since: '2026-03-05' })
  })

  it('tells who asked whom', () => {
    expect(friendshipOf(data, 'asked-me')).toEqual({ status: 'pending_in' })
    expect(friendshipOf(data, 'i-asked')).toEqual({ status: 'pending_out' })
  })

  it('falls back to none', () => {
    expect(friendshipOf(data, 'stranger')).toEqual({ status: 'none' })
  })
})
