import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { NextIntlClientProvider } from 'next-intl'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import messages from '../messages/en.json'
import { useActiveChatStore } from '@/features/chat/model/active-chat-store'
import { MobileBottomNav } from '@/widgets/mobile-bottom-nav/ui/MobileBottomNav'

const nav = vi.hoisted(() => ({ pathname: '/app' }))
const friends = vi.hoisted(() => ({ incoming: [] as unknown[] }))

vi.mock('next/navigation', async (original) => ({
  ...(await original<typeof import('next/navigation')>()),
  usePathname: () => nav.pathname,
  useParams: () => ({ locale: 'en' }),
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), prefetch: vi.fn(), refresh: vi.fn(), back: vi.fn() })
}))
vi.mock('@/entities/friendship/model/useFriends', () => ({ useFriends: () => ({ data: friends }) }))
vi.mock('@/entities/chat/model/useInbox', () => ({ useInbox: () => ({ data: { totalUnread: 0 } }) }))
vi.mock('@/features/manage-cubes/model/useCubeActions', () => ({ useCubeActions: () => ({ handleCreate: vi.fn() }) }))

const labels = messages.Index.NavMain

const renderAt = (pathname: string) => {
  nav.pathname = pathname
  return render(
    <NextIntlClientProvider locale="en" messages={messages} timeZone="UTC">
      <MobileBottomNav />
    </NextIntlClientProvider>
  )
}

const openMore = () => {
  fireEvent.click(screen.getByRole('button', { name: labels.more }))
  return within(screen.getByRole('dialog'))
}

beforeEach(() => {
  friends.incoming = []
  useActiveChatStore.setState({ activeChatId: null })
})
afterEach(cleanup)

describe('MobileBottomNav', () => {
  it.each(['/app', '/options', '/people', '/algorithms/pll', '/free-play', '/messages', '/account'])(
    'stays visible on %s',
    (pathname) => {
      renderAt(pathname)
      expect(screen.getByRole('navigation')).toBeTruthy()
    }
  )

  it('leaves live rooms and open conversations full screen', () => {
    renderAt('/free-play/abc123')
    expect(screen.queryByRole('navigation')).toBeNull()
    cleanup()

    useActiveChatStore.setState({ activeChatId: 'chat' })
    renderAt('/messages')
    expect(screen.queryByRole('navigation')).toBeNull()
    cleanup()

    renderAt('/people')
    expect(screen.getByRole('navigation')).toBeTruthy()
  })

  it('offers every section that is not a tab', () => {
    renderAt('/app')
    const urls = openMore()
      .getAllByRole('link')
      .map((link) => link.getAttribute('href'))

    expect(urls).toEqual([
      '/people',
      '/friends',
      '/messages',
      'https://wcaanalysis.xyz/',
      '/leaderboards',
      '/friends-leaderboard',
      '/free-play',
      '/algorithms/trainer',
      '/algorithms',
      '/options'
    ])
  })

  it('marks only the closest section as current', () => {
    renderAt('/algorithms/trainer')
    const current = openMore()
      .getAllByRole('link')
      .filter((link) => link.getAttribute('aria-current') === 'page')

    expect(current.map((link) => link.getAttribute('href'))).toEqual(['/algorithms/trainer'])
  })

  it('closes the panel after choosing a section', () => {
    renderAt('/app')
    fireEvent.click(openMore().getByRole('link', { name: labels.community }))
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('shows pending friend requests inside the panel', () => {
    friends.incoming = [{}, {}]
    renderAt('/app')
    expect(openMore().getByText('2')).toBeTruthy()
  })
})
