import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { NextIntlClientProvider } from 'next-intl'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import messages from '../messages/en.json'
import { stepsToPreviousPage } from '@/shared/lib/stepsToPreviousPage'
import { BackBar } from '@/shared/ui/back-bar/BackBar'
import { BackButton } from '@/shared/ui/back-bar/BackButton'

vi.mock('next/navigation', async (original) => ({
  ...(await original<typeof import('next/navigation')>()),
  usePathname: () => '/people/user-1',
  useParams: () => ({ locale: 'en' }),
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), prefetch: vi.fn(), refresh: vi.fn(), back: vi.fn() })
}))

const visit = (paths: string[], at = paths.length - 1) => {
  const entries = paths.map((path, index) => ({ index, url: `https://nexustimer.com${path}` }))
  vi.stubGlobal('navigation', { currentEntry: entries[at], entries: () => entries })
}

const leaveOverlayEntry = (depth: number) => window.history.replaceState({ __overlayDepth: depth }, '')

const withMessages = (children: React.ReactNode) => (
  <NextIntlClientProvider locale="en" messages={messages} timeZone="UTC">
    {children}
  </NextIntlClientProvider>
)

const go = vi.spyOn(window.history, 'go').mockImplementation(() => {})

beforeEach(() => {
  go.mockClear()
  window.history.replaceState(null, '')
})
afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

describe('stepsToPreviousPage', () => {
  it('has nowhere to go on browsers without the Navigation API', () => {
    expect(stepsToPreviousPage()).toBeNull()
  })

  it('has nowhere to go when the page was opened from a link', () => {
    visit(['/people/user-1'])
    expect(stepsToPreviousPage()).toBeNull()
  })

  it('returns to the page before this one', () => {
    visit(['/app', '/leaderboards', '/people/user-1'])
    expect(stepsToPreviousPage()).toBe(-1)
  })

  it('skips entries of the same page', () => {
    visit(['/leaderboards', '/people/user-1', '/people/user-1?tab=cubes', '/people/user-1?tab=shared'])
    expect(stepsToPreviousPage()).toBe(-3)
  })

  it('ignores the pages ahead', () => {
    visit(['/leaderboards', '/people/user-1', '/account'], 1)
    expect(stepsToPreviousPage()).toBe(-1)
  })

  it('leaves the last step to the overlay history when a closed panel left entries', () => {
    visit(['/leaderboards', '/people/user-1', '/people/user-1', '/people/user-1'])
    leaveOverlayEntry(2)
    expect(stepsToPreviousPage()).toBe(-2)
  })
})

describe('BackButton', () => {
  it('goes back through history when there is a page to return to', () => {
    visit(['/leaderboards', '/people/user-1'])
    render(withMessages(<BackButton href="/people" />))

    expect(fireEvent.click(screen.getByRole('link', { name: 'Back' }))).toBe(false)
    expect(go).toHaveBeenCalledWith(-1)
  })

  it('links to the parent page otherwise', () => {
    render(withMessages(<BackButton href="/people" />))
    const link = screen.getByRole('link', { name: 'Back' })
    fireEvent.click(link)

    expect(link).toHaveAttribute('href', '/people')
    expect(go).not.toHaveBeenCalled()
  })

  it('can sit over a cover without taking space', () => {
    render(withMessages(<BackButton href="/people" className="absolute" />))
    const link = screen.getByRole('link', { name: 'Back' })

    expect(link).toHaveClass('absolute', 'size-11')
    expect(link).not.toHaveClass('relative')
  })

  it('names the page beside the arrow only when asked', () => {
    const { rerender } = render(withMessages(<BackBar href="/account" title="Edit Nexi" />))
    expect(screen.getByText('Edit Nexi')).toBeInTheDocument()

    rerender(withMessages(<BackBar href="/algorithms" />))
    expect(screen.queryByText('Edit Nexi')).toBeNull()
  })
})
