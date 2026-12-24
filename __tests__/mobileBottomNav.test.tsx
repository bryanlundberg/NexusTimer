import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { NextIntlClientProvider } from 'next-intl'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import messages from '../messages/en.json'
import AlertsProvider from '@/components/alerts-provider'
import { useActiveChatStore } from '@/features/chat/model/active-chat-store'
import { useOverlayStore } from '@/shared/model/overlay-store/useOverlayStore'
import { useTimerStore } from '@/shared/model/timer/useTimerStore'
import { MobileBottomNav } from '@/widgets/mobile-bottom-nav/ui/MobileBottomNav'

const nav = vi.hoisted(() => ({ pathname: '/app' }))
const friends = vi.hoisted(() => ({ incoming: [] as unknown[] }))
const account = vi.hoisted(() => ({ user: null as { id: string; name: string; email: string; image: string } | null }))
const events = vi.hoisted(() => ({ active: false }))

vi.mock('next/navigation', async (original) => ({
  ...(await original<typeof import('next/navigation')>()),
  usePathname: () => nav.pathname,
  useParams: () => ({ locale: 'en' }),
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), prefetch: vi.fn(), refresh: vi.fn(), back: vi.fn() })
}))
vi.mock('@/entities/friendship/model/useFriends', () => ({ useFriends: () => ({ data: friends }) }))
vi.mock('@/entities/chat/model/useInbox', () => ({ useInbox: () => ({ data: { totalUnread: 0 } }) }))
vi.mock('@/features/manage-cubes/model/useCubeActions', () => ({ useCubeActions: () => ({ handleCreate: vi.fn() }) }))
vi.mock('@/shared/model/useSession', () => ({
  useSession: () => ({
    data: account.user && { user: account.user },
    status: account.user ? 'authenticated' : 'unauthenticated',
    update: vi.fn()
  })
}))
vi.mock('@/features/presence/model/usePresence', async (original) => ({
  ...(await original<typeof import('@/features/presence/model/usePresence')>()),
  usePresence: () => ({ state: 'online' })
}))
vi.mock('@/features/events/model/useActiveEvent', () => ({
  useActiveEvent: () => ({ event: events.active ? { id: 'test-event' } : null, dayKey: '' })
}))
vi.mock('@/features/events/ui/EventSidebarPreview', () => ({
  EventSidebarPreview: ({ onOpen }: { onOpen: () => void }) => <button onClick={onOpen}>event preview</button>
}))

const labels = messages.Index.NavMain
const ROSE = { id: 'user-1', name: 'Rose Cuber', email: 'rose@example.com', image: '' }

const renderAt = (pathname: string) => {
  nav.pathname = pathname
  return render(
    <NextIntlClientProvider locale="en" messages={messages} timeZone="UTC">
      <AlertsProvider>
        <MobileBottomNav />
      </AlertsProvider>
    </NextIntlClientProvider>
  )
}

const openMore = () => {
  fireEvent.click(screen.getByRole('button', { name: labels.more }))
  return within(screen.getByRole('dialog'))
}

const openAccount = () => {
  account.user = ROSE
  renderAt('/people')
  const panel = openMore()
  fireEvent.click(panel.getAllByRole('button', { name: /Rose Cuber/ })[0])
  return panel
}

const isReachable = (element: HTMLElement) => element.closest('[inert]') === null

beforeEach(() => {
  friends.incoming = []
  account.user = null
  events.active = false
  useOverlayStore.setState({ activeOverlay: null, isOpen: false })
  useTimerStore.setState({ isSolving: false })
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
      '/sign-in',
      '/people',
      '/friends',
      '/messages',
      'https://wcaanalysis.xyz/',
      '/leaderboards',
      '/friends-leaderboard',
      '/free-play',
      '/algorithms/trainer',
      '/algorithms',
      '/options',
      'https://discord.gg/eCgTKcavec',
      'https://github.com/bryanlundberg/NexusTimer'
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

  it('asks guests to sign in and hides what needs an account', () => {
    renderAt('/people')
    const panel = openMore()

    expect(panel.getByRole('link', { name: messages.Index.Auth['sign-in'] })).toHaveAttribute('href', '/sign-in')
    expect(panel.queryByRole('button', { name: messages.Index.CoreHeader['give-feedback'] })).toBeNull()
    expect(panel.queryByRole('button', { name: labels['log-out'] })).toBeNull()
  })

  it('keeps status, backups and sign out one step inside the panel', () => {
    const panel = openAccount()

    for (const name of [
      messages.Index.Presence.busy,
      labels['public-profile'],
      labels.transfer,
      messages.Index.SettingsPage['backups-tab'],
      labels['log-out']
    ]) {
      expect(isReachable(panel.getByRole('button', { name }))).toBe(true)
    }
    expect(isReachable(panel.getByRole('link', { name: labels.community }))).toBe(false)
  })

  it('goes back from the account to the sections and starts there next time', () => {
    const panel = openAccount()
    expect(panel.getByRole('button', { name: labels.more })).toHaveFocus()

    fireEvent.click(panel.getByRole('button', { name: labels.more }))
    expect(isReachable(panel.getByRole('link', { name: labels.community }))).toBe(true)
    expect(isReachable(panel.getByRole('button', { name: labels['log-out'] }))).toBe(false)
    expect(panel.getAllByRole('button', { name: /Rose Cuber/ })[0]).toHaveFocus()
  })

  it('swaps the panel for the feedback form', () => {
    account.user = ROSE
    renderAt('/people')
    fireEvent.click(openMore().getByRole('button', { name: messages.Index.CoreHeader['give-feedback'] }))

    expect(screen.queryByRole('dialog')).toBeNull()
    expect(useOverlayStore.getState()).toMatchObject({ isOpen: true, activeOverlay: { id: 'feedback' } })
  })

  it('shows the running event in place of the streak and closes to open it', () => {
    renderAt('/people')
    expect(openMore().getByRole('button', { expanded: false })).toBeTruthy()
    cleanup()

    events.active = true
    renderAt('/people')
    fireEvent.click(openMore().getByRole('button', { name: 'event preview' }))
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('still offers the install after a solve hid the bar', () => {
    renderAt('/app')
    expect(openMore().queryByRole('button', { name: labels['install-app'] })).toBeNull()
    cleanup()

    renderAt('/app')
    const prompt = vi.fn().mockResolvedValue(undefined)
    const offer = Object.assign(new Event('beforeinstallprompt', { cancelable: true }), {
      prompt,
      userChoice: Promise.resolve({ outcome: 'dismissed' })
    })
    act(() => {
      window.dispatchEvent(offer)
    })
    act(() => useTimerStore.setState({ isSolving: true }))
    act(() => useTimerStore.setState({ isSolving: false }))

    fireEvent.click(openMore().getByRole('button', { name: labels['install-app'] }))
    expect(prompt).toHaveBeenCalledTimes(1)
  })
})
