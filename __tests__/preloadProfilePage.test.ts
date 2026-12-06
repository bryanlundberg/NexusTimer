import { afterEach, describe, expect, it, vi } from 'vitest'
import { preload } from 'swr'
import { preloadProfilePage } from '@/widgets/people/model/preloadProfilePage'

const ID = '64b7f0c2a1b2c3d4e5f60718'
const OTHER_ID = '64b7f0c2a1b2c3d4e5f60719'

const pageOf = (id: string, username: string) => ({
  profile: { _id: id, username, name: 'Ana' },
  stats: { stats: null },
  learned: { total: 2, methods: [] },
  sharedSolves: { items: [], total: 1, nextCursor: null }
})

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status })

const taken = (key: string) => {
  const fallback = vi.fn(() => Promise.resolve('fetched'))
  return { value: preload(key, fallback), fallback }
}

afterEach(() => vi.unstubAllGlobals())

describe('preloadProfilePage', () => {
  it('serves every part of a profile opened by username from one request', async () => {
    const fetchMock = vi.fn(() => Promise.resolve(json(pageOf(ID, 'ana'))))
    vi.stubGlobal('fetch', fetchMock)

    preloadProfilePage('ana')
    const user = taken('/api/v1/users/ana')
    expect(await user.value).toMatchObject({ _id: ID })

    for (const [key, expected] of [
      [`/api/v1/users/${ID}/stats`, { stats: null }],
      [`/api/v1/users/${ID}/learned`, { total: 2, methods: [] }],
      [`/api/v1/users/${ID}/shared-solves`, { items: [], total: 1, nextCursor: null }]
    ] as const) {
      const part = taken(key)
      expect(await part.value).toEqual(expected)
      expect(part.fallback).not.toHaveBeenCalled()
    }

    expect(user.fallback).not.toHaveBeenCalled()
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(fetchMock).toHaveBeenCalledWith('/api/v1/users/ana/page')
  })

  it('preloads stats right away when the profile is opened by id', async () => {
    const fetchMock = vi.fn(() => Promise.resolve(json(pageOf(OTHER_ID, 'bea'))))
    vi.stubGlobal('fetch', fetchMock)

    preloadProfilePage(OTHER_ID)
    const stats = taken(`/api/v1/users/${OTHER_ID}/stats`)

    expect(await stats.value).toEqual({ stats: null })
    expect(stats.fallback).not.toHaveBeenCalled()
    expect(await taken(`/api/v1/users/${OTHER_ID}`).value).toMatchObject({ username: 'bea' })
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('answers null for an unknown user', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.resolve(json({ message: 'User not found' }, 404)))
    )

    preloadProfilePage('ghost')

    expect(await taken('/api/v1/users/ghost').value).toBeNull()
  })

  it('falls back to the profile endpoint when the page endpoint fails', async () => {
    const fetchMock = vi.fn((url: string) =>
      Promise.resolve(url.endsWith('/page') ? json({}, 500) : json({ _id: ID, username: 'cleo' }))
    )
    vi.stubGlobal('fetch', fetchMock)

    preloadProfilePage('cleo')

    expect(await taken('/api/v1/users/cleo').value).toEqual({ _id: ID, username: 'cleo' })
    expect(fetchMock).toHaveBeenLastCalledWith('/api/v1/users/cleo')
  })
})
