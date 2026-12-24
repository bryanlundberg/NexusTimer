import { describe, expect, it } from 'vitest'
import { matchesUser, sortByPresence } from '@/entities/friendship/lib/friendList'
import type { FriendEntry } from '@/entities/friendship/model/types'

const entry = (id: string, name: string): FriendEntry => ({
  user: { _id: id, name, username: `${id}_cuber`, image: '' },
  since: '2026-01-01T00:00:00Z'
})

describe('matchesUser', () => {
  it('ignores case, accents and a leading @', () => {
    const { user } = entry('sofi', 'Sofía López')
    expect(matchesUser(user, 'sofia')).toBe(true)
    expect(matchesUser(user, '@SOFI_')).toBe(true)
    expect(matchesUser(user, '  ')).toBe(true)
    expect(matchesUser(user, 'marcus')).toBe(false)
  })
})

describe('sortByPresence', () => {
  it('puts connected friends first and then sorts by name', () => {
    const states: Record<string, string> = { a: 'offline', b: 'away', c: 'online' }
    const friends = [entry('d', 'Zoe'), entry('a', 'Ana'), entry('b', 'Beto'), entry('c', 'Caro')]
    const sorted = sortByPresence(friends, (id) => states[id] ?? 'unknown')
    expect(sorted.map(({ user }) => user.name)).toEqual(['Caro', 'Beto', 'Ana', 'Zoe'])
    expect(friends[0].user.name).toBe('Zoe')
  })
})
