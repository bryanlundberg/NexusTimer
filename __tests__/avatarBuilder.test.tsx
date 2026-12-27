import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { NextIntlClientProvider } from 'next-intl'
import type { ReactNode } from 'react'
import { AvatarBuilder } from '@/features/avatar-builder/ui/AvatarBuilder'
import messages from '../messages/en.json'

const { push, update } = vi.hoisted(() => ({ push: vi.fn(), update: vi.fn() }))

vi.mock('@/shared/config/i18n/navigation', () => ({
  Link: ({ children, href }: { children: ReactNode; href: string }) => <a href={href}>{children}</a>,
  useRouter: () => ({ push })
}))
vi.mock('@/shared/model/useSession', () => ({ useSession: () => ({ update }) }))
vi.mock('@/features/realtime/model/realtime-bus', () => ({ refreshRealtime: vi.fn() }))
vi.mock('@/shared/lib/loader', () => ({ default: { start: vi.fn(), stop: vi.fn() } }))

const openTab = (name: string) => fireEvent.mouseDown(screen.getByRole('tab', { name }), { button: 0 })
const press = (name: string) => fireEvent.click(screen.getByRole('button', { name }))

describe('avatar builder', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe() {}
        disconnect() {}
      }
    )
    render(
      <NextIntlClientProvider locale="en" messages={messages}>
        <AvatarBuilder />
      </NextIntlClientProvider>
    )
  })

  it('previews every landscape and marks the chosen one', () => {
    expect(screen.getByRole('button', { name: 'Mountains' })).toHaveAttribute('aria-pressed', 'true')
    press('Volcano')
    expect(screen.getByRole('button', { name: 'Volcano' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: 'Mountains' })).toHaveAttribute('aria-pressed', 'false')
  })

  it('saves the chosen landscape and goes back to the account', async () => {
    const fetchMock = vi.fn(async () => new Response('{}', { status: 200 }))
    vi.stubGlobal('fetch', fetchMock)
    press('Wave')
    openTab('Time of day')
    press('Night')
    openTab('Details')
    press('Meteor')
    press('Save')

    await waitFor(() => expect(push).toHaveBeenCalledWith('/account'))
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit]
    expect(url).toBe('/api/v1/users/avatar/scene')
    expect(JSON.parse(String(init.body))).toMatchObject({ v: 1, scene: 'wave', time: 'night', effect: 'meteor' })
  })

  afterEach(() => vi.unstubAllGlobals())
})
