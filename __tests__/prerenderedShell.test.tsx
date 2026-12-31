import type { ReactNode } from 'react'
import { act, cleanup } from '@testing-library/react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { renderToString } from 'react-dom/server'
import { NextIntlClientProvider } from 'next-intl'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import messages from '../messages/en.json'
import { ALGORITHM_SETS } from '@/shared/const/algorithms-sets'
import { isPrerenderedRoute } from '@/shared/lib/isPrerenderedRoute'
import { SidebarProvider } from '@/components/ui/sidebar'
import AlertsProvider from '@/components/alerts-provider'
import PreloadAppProvider from '@/components/preload-app-provider'
import { AppSidebar } from '@/widgets/sidebar/ui/AppSidebar'
import { MobileBottomNav } from '@/widgets/mobile-bottom-nav/ui/MobileBottomNav'
import { EventLayer } from '@/features/events/ui/EventLayer'
import { AlgorithmsList } from '@/features/algorithms-list/ui/AlgorithmsList'
import AlgorithmsMethodsPage from '@/app/[locale]/(with-sidebar)/algorithms/page'
import FreePlayPage from '@/app/[locale]/(with-sidebar)/(multiplayer)/free-play/page'
import LeaderboardFallback from '@/widgets/leaderboards/ui/LeaderboardFallback'
import TrainerExperience from '@/features/trainer/ui/TrainerExperience'

const nav = vi.hoisted(() => ({ pathname: '/algorithms/pll' }))
const db = vi.hoisted(() => ({ getAll: vi.fn() }))
const events = vi.hoisted(() => ({ active: false }))

vi.mock('@/features/timer/model/timerFonts', () => ({ getTimerFont: () => undefined, timerFonts: {} }))
vi.mock('next/navigation', async (original) => ({
  ...(await original<typeof import('next/navigation')>()),
  usePathname: () => nav.pathname,
  useParams: () => ({ locale: 'en' }),
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), prefetch: vi.fn(), refresh: vi.fn(), back: vi.fn() })
}))
vi.mock('@/entities/cube/api/indexdb', () => ({ cubesDB: db }))
vi.mock('@/shared/model/useSession', () => ({
  useSession: () => ({ data: null, status: 'loading', update: vi.fn() })
}))
vi.mock('@nexustimer/contracts', async (original) => ({
  ...(await original<typeof import('@nexustimer/contracts')>()),
  activeDailyClaimEvent: () => (events.active ? { id: 'test-event' } : null)
}))
vi.mock('@/features/events/ui/EventSidebarPreview', () => ({ EventSidebarPreview: () => <p>event preview</p> }))
vi.mock('@/features/events/ui/EventReminder', () => ({ EventReminder: () => <p>event reminder</p> }))

const pll = ALGORITHM_SETS.find((set) => set.slug === 'pll')!

const shell = (page: ReactNode) => (
  <NextIntlClientProvider locale="en" messages={messages} timeZone="UTC">
    <SidebarProvider>
      <AlertsProvider>
        <PreloadAppProvider>
          <AppSidebar />
          <main>{page}</main>
          <MobileBottomNav />
          <EventLayer />
        </PreloadAppProvider>
      </AlertsProvider>
    </SidebarProvider>
  </NextIntlClientProvider>
)

const serverRender = (page: ReactNode) => renderToString(shell(page))

const pages: [string, ReactNode, string][] = [
  [
    '/algorithms/pll',
    <AlgorithmsList key="pll" algorithms={pll.algorithms} viz={pll.viz} puzzle={pll.puzzle} methodSlug="pll" />,
    pll.algorithms[0].name
  ],
  ['/algorithms', <AlgorithmsMethodsPage key="sets" />, 'href="/algorithms/pll"'],
  ['/algorithms/trainer', <TrainerExperience key="trainer" />, 'id="touch"'],
  ['/leaderboards', <LeaderboardFallback key="leaderboards" />, `${messages.Index.LeaderboardsPage.title}</h1>`],
  ['/free-play', <FreePlayPage key="free-play" />, messages.Multiplayer.title]
]

beforeEach(() => {
  events.active = false
  db.getAll.mockReturnValue(new Promise(() => {}))
  const noop = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
  vi.stubGlobal('ResizeObserver', noop)
  vi.stubGlobal('IntersectionObserver', noop)
  vi.stubGlobal('matchMedia', () => Object.assign(new EventTarget(), { matches: false }))
})

afterEach(() => {
  cleanup()
  document.body.innerHTML = ''
  vi.unstubAllGlobals()
})

describe('prerendered shell', () => {
  it.each(pages)('puts the content of %s in the server HTML', (pathname, page, expected) => {
    nav.pathname = pathname
    const html = serverRender(page)

    expect(html.slice(html.indexOf('<main>'))).toContain(expected)
    expect(html).toContain('href="/leaderboards"')
  })

  it.each(pages)('hydrates %s without a mismatch while an event is running', async (pathname, page) => {
    nav.pathname = pathname
    const container = document.createElement('div')
    document.body.append(container)
    container.innerHTML = serverRender(page)

    events.active = true
    const onRecoverableError = vi.fn()
    const root = await act(async () => hydrateRoot(container, shell(page), { onRecoverableError }))

    expect(onRecoverableError).not.toHaveBeenCalled()
    expect(container.textContent).toContain('event preview')
    act(() => root.unmount())
  })

  it('keeps pages that need the stored cubes waiting', () => {
    nav.pathname = '/app'
    expect(serverRender(<p>timer</p>)).not.toContain('timer</p>')
  })

  it('shows the page when the stored cubes cannot be read', async () => {
    nav.pathname = '/app'
    db.getAll.mockRejectedValue(new Error('blocked'))
    const log = vi.spyOn(console, 'error').mockImplementation(() => {})
    const container = document.createElement('div')
    document.body.append(container)
    const root = createRoot(container)
    await act(async () => root.render(shell(<p>timer page</p>)))

    await vi.waitFor(() => expect(container.textContent).toContain('timer page'), { timeout: 4000 })
    expect(log).toHaveBeenCalledWith('Failed to load cubes:', expect.any(Error))
    act(() => root.unmount())
    log.mockRestore()
  })
})

describe('isPrerenderedRoute', () => {
  it.each(['/algorithms', '/algorithms/pll', '/algorithms/trainer', '/leaderboards', '/free-play'])('%s', (path) => {
    expect(isPrerenderedRoute(path)).toBe(true)
  })

  it.each(['/app', '/stats', '/free-play/room', '/algorithms/trainer/history', '/people/1'])('not %s', (path) => {
    expect(isPrerenderedRoute(path)).toBe(false)
  })
})
