import { act, cleanup, fireEvent, render, renderHook, screen, waitFor } from '@testing-library/react'
import { type RoomPlayer, type RoomSnapshot, STYLED_USERS_LIMIT, type StyledUser } from '@nexustimer/contracts'
import { NextIntlClientProvider } from 'next-intl'
import type { ReactNode } from 'react'
import { SWRConfig } from 'swr'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import messages from '../messages/en.json'
import { DEFAULT_STYLE } from '@/entities/profile-style/lib/normalizeStyle'
import { useProfileStyles } from '@/entities/profile-style/model/useProfileStyles'
import { initialRoomState } from '@/features/free-play-room/model/room-state'
import { useRoomStore } from '@/features/free-play-room/model/useRoomStore'
import { peopleIn } from '@/features/free-play-room/model/useRoomStyles'
import ChatAuthor from '@/features/free-play-room/ui/chat-author'
import LivePlayersPanel from '@/features/free-play-room/ui/live-players-panel'
import ResultsTab from '@/features/free-play-room/ui/results-tab'
import RoomPlayersStrip from '@/features/free-play-room/ui/room-players-strip'

const player = (userId: string): RoomPlayer => ({
  userId,
  name: userId,
  image: null,
  joinedAt: 0,
  status: 'idle',
  statusAt: 0,
  online: true
})

const room: RoomSnapshot = {
  roomId: 'room1',
  name: 'Room',
  event: '3x3',
  private: false,
  maxRoundTime: 60,
  maxPlayers: 16,
  createdBy: 'ana',
  createdAt: 0,
  leaderId: 'ben',
  round: { index: 1, scramble: 'R U', startsAt: 0, deadline: 0 },
  players: [player('ana'), player('ben')],
  solves: [{ userId: 'ana', round: 1, time: 9000, penalty: 'dnf', confirmBy: 0, submittedAt: 0 }],
  version: 1
}

vi.mock('@/shared/config/i18n/navigation', () => ({
  Link: ({ children, ...props }: React.ComponentProps<'a'>) => <a {...props}>{children}</a>
}))

const dressed = (_id: string): StyledUser => ({ _id, plus: { since: 0 }, profileStyle: DEFAULT_STYLE })
const request = vi.fn<(url: string) => Promise<Response>>()
const asked = () => request.mock.calls.map(([url]) => new URL(url, 'http://nexus').searchParams.get('ids')?.split(','))

const wrapper = ({ children }: { children: ReactNode }) => (
  <NextIntlClientProvider locale="en" messages={messages}>
    <SWRConfig value={{ provider: () => new Map(), shouldRetryOnError: false }}>{children}</SWRConfig>
  </NextIntlClientProvider>
)

const plateOf = (name: string) => screen.getByText(name).closest('[data-style-scope]')
const membersAre = (players: RoomPlayer[], version: number) =>
  act(async () =>
    useRoomStore.getState().apply({ type: 'room:members', roomId: 'room1', players, leaderId: 'ben', version })
  )

beforeEach(() => {
  request.mockReset().mockImplementation(async () => Response.json([dressed('ana')]))
  vi.stubGlobal('fetch', request)
  vi.stubGlobal('matchMedia', () => ({ matches: true }))
  useRoomStore.setState({ ...initialRoomState, roomId: 'room1', phase: 'joined', room, knownPlayers: {} })
})
afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

describe('styles in a live room', () => {
  it('counts whoever is playing first, then those who solved, wrote or left', () => {
    const chat = [{ id: 1, userId: 'dan', name: 'dan', image: null, text: 'gg', sentAt: 0 }]
    const solves = [...room.solves, { ...room.solves[0], userId: 'caro' }]
    const knownPlayers = { eva: { name: 'eva', image: null }, ben: { name: 'ben', image: null } }

    expect(peopleIn({ room: { ...room, solves, chat }, knownPlayers })).toEqual(['ana', 'ben', 'caro', 'dan', 'eva'])
    expect(peopleIn({ room: null, knownPlayers })).toEqual([])
  })

  it('asks once for everyone and dresses only who has a style', async () => {
    render(<LivePlayersPanel selfId="ana" />, { wrapper })

    await waitFor(() => expect(plateOf('ana')).not.toBeNull())
    expect(plateOf('ben')).toBeNull()
    expect(asked()).toEqual([['ana', 'ben']])
  })

  it('asks again for a newcomer, without undressing anyone, but not when someone leaves', async () => {
    render(<LivePlayersPanel selfId="ana" />, { wrapper })
    await waitFor(() => expect(plateOf('ana')).not.toBeNull())

    request.mockImplementation(() => new Promise(() => {}))
    await membersAre([player('ana'), player('ben'), player('caro')], 2)

    expect(asked().at(-1)).toEqual(['ana', 'ben', 'caro'])
    expect(plateOf('ana')).not.toBeNull()

    await membersAre([player('ana'), { ...player('ben'), status: 'solving' }], 3)

    expect(screen.queryByText('caro')).toBeNull()
    expect(request).toHaveBeenCalledTimes(2)
  })

  it('leaves everyone plain when the styles do not arrive', async () => {
    request.mockImplementation(async () => new Response(null, { status: 404 }))
    render(<LivePlayersPanel selfId="ana" />, { wrapper })

    await waitFor(() => expect(request).toHaveBeenCalled())
    expect([plateOf('ana'), plateOf('ben')]).toEqual([null, null])
  })

  it('writes the time in the ink of the plate on phones', async () => {
    render(<RoomPlayersStrip selfId="ana" onInvite={() => {}} />, { wrapper })
    expect(screen.getByText('DNF').className).toContain('text-destructive')

    await waitFor(() => expect(plateOf('ana')).not.toBeNull())
    expect(screen.getByText('DNF').className).not.toContain('text-destructive')
  })

  it('loads and opens the card of a player only when someone points at them', async () => {
    render(<LivePlayersPanel selfId="ana" />, { wrapper })
    await waitFor(() => expect(plateOf('ana')).not.toBeNull())
    const link = screen.getByText('ana').closest('a')!
    expect(link.getAttribute('href')).toBe('/people/ana')
    expect(link.getAttribute('target')).toBe('_blank')
    expect(request).toHaveBeenCalledTimes(1)

    request.mockImplementation(async () =>
      Response.json({ _id: 'ana', name: 'ana', username: 'ana_cubes', image: '', goal: 'Sub 10' })
    )
    fireEvent.focus(link)

    expect((await screen.findAllByText('Sub 10')).length).toBeGreaterThan(0)
    expect(request.mock.calls.at(-1)?.[0]).toBe('/api/v1/users/ana')
  })

  it('dresses the results and the names of the chat', async () => {
    render(<ResultsTab />, { wrapper })
    await waitFor(() => expect(plateOf('ana')).not.toBeNull())
    cleanup()

    render(<ChatAuthor userId="ana" name="ana" isOwn styled={{ style: DEFAULT_STYLE, months: 3 }} />, { wrapper })
    render(<ChatAuthor userId="ben" name="ben" isOwn={false} />, { wrapper })
    expect(plateOf('ana')).not.toBeNull()
    expect(plateOf('ben')).toBeNull()
  })
})

describe('useProfileStyles', () => {
  it('shares one request whatever the order, and never goes over the limit', async () => {
    const { rerender } = renderHook(({ ids }) => useProfileStyles(ids), {
      wrapper,
      initialProps: { ids: ['ben', 'ana'] }
    })
    rerender({ ids: ['ana', 'ben'] })
    await waitFor(() => expect(asked()).toEqual([['ana', 'ben']]))

    rerender({ ids: Array.from({ length: STYLED_USERS_LIMIT + 5 }, (_, index) => `user-${index}`) })
    await waitFor(() => expect(asked().at(-1)).toHaveLength(STYLED_USERS_LIMIT))
  })

  it('asks for nothing without people', () => {
    renderHook(() => useProfileStyles([]), { wrapper })

    expect(request).not.toHaveBeenCalled()
  })
})
