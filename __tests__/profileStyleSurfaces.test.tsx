import { cleanup, render, screen } from '@testing-library/react'
import { NextIntlClientProvider } from 'next-intl'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import messages from '../messages/en.json'
import { DEFAULT_STYLE } from '@/entities/profile-style/lib/normalizeStyle'
import { ProfileStylePreview } from '@/entities/profile-style/model/profileStylePreview'
import { useProfileStyleStore } from '@/entities/profile-style/model/useProfileStyleStore'
import { UserCell } from '@/features/leaderboards-table/ui/UserCell'

vi.mock('@/shared/config/i18n/navigation', () => ({
  Link: ({ children, ...props }: React.ComponentProps<'a'>) => <a {...props}>{children}</a>
}))

const user = { _id: 'user-1', name: 'Ana', username: 'ana', image: '' }
const styled = { style: DEFAULT_STYLE, months: 12 }

const cell = (preview?: React.ComponentProps<typeof ProfileStylePreview.Provider>['value']) =>
  render(
    <NextIntlClientProvider locale="en" messages={messages}>
      <ProfileStylePreview.Provider value={preview ?? null}>
        <UserCell user={user} />
      </ProfileStylePreview.Provider>
    </NextIntlClientProvider>
  )

const isStyled = () => screen.getByRole('link').hasAttribute('data-style-scope')

beforeEach(() => useProfileStyleStore.setState({ saved: {}, community: false }))
afterEach(cleanup)

describe('leaderboard row style', () => {
  it('leaves the row untouched for people without a style', () => {
    cell()

    expect(isStyled()).toBe(false)
    expect(screen.queryByRole('img')).toBeNull()
  })

  it('dresses the row and says how long the person has been subscribed', () => {
    useProfileStyleStore.getState().save('user-1', styled)
    cell()

    expect(isStyled()).toBe(true)
    expect(screen.getByRole('img', { name: 'Subscribed for 12 months: PLL' })).toBeTruthy()
  })

  it('goes back to plain when the style is removed', () => {
    useProfileStyleStore.getState().save('user-1', styled)
    useProfileStyleStore.getState().remove('user-1')
    cell()

    expect(isStyled()).toBe(false)
  })

  it('styles everyone while the community preview is on', () => {
    useProfileStyleStore.getState().setCommunity(true)
    cell()

    expect(isStyled()).toBe(true)
  })

  it('shows the draft being edited over the saved style, only for that person', () => {
    cell({ userId: 'user-1', styled: { ...styled, months: 1 } })
    expect(screen.getByRole('img', { name: 'Subscribed for 1 month: Cross' })).toBeTruthy()

    cleanup()
    cell({ userId: 'someone-else', styled })
    expect(isStyled()).toBe(false)
  })
})
