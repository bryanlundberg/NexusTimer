import type { ComponentProps, ReactElement } from 'react'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { NextIntlClientProvider } from 'next-intl'
import { SWRConfig } from 'swr'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import messages from '../messages/en.json'
import { DEFAULT_STYLE } from '@/entities/profile-style/lib/normalizeStyle'
import type { UserDocument } from '@/entities/user/model/user'
import { EditStyleLink } from '@/features/account-profile/ui/EditStyleLink'
import { PLUS_PRICE } from '@/shared/config/plus'
import { StyleStudio } from '@/widgets/style-studio/ui/StyleStudio'

const payments = vi.hoisted(() => ({ config: null as object | null }))

vi.mock('@/shared/config/paddle', () => ({
  get paddleConfig() {
    return payments.config
  }
}))
vi.mock('@/shared/config/i18n/navigation', () => ({
  Link: ({ children, ...props }: ComponentProps<'a'>) => <a {...props}>{children}</a>,
  useRouter: () => ({ replace: vi.fn() })
}))
vi.mock('@/shared/model/useSession', () => ({ useSession: () => ({ data: null }) }))

const texts = messages.Index.ProfileStyle
const buy = `Get Plus for ${PLUS_PRICE}`
const account = { _id: 'user-1', name: 'Ana', username: 'ana', image: '' } as UserDocument
const withPlus = { ...account, plus: { since: 1_798_156_800_000 }, profileStyle: DEFAULT_STYLE }

const show = (ui: ReactElement) =>
  render(
    <NextIntlClientProvider locale="en" messages={messages}>
      <SWRConfig value={{ provider: () => new Map() }}>{ui}</SWRConfig>
    </NextIntlClientProvider>
  )

const buttons = () => {
  const names = screen.getAllByRole('button').map((button) => button.textContent)
  return [texts.scramble, texts.save, texts.remove, buy].filter((name) => names.includes(name))
}

beforeEach(() => {
  payments.config = null
  localStorage.clear()
  vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener() {}, removeEventListener() {} }))
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    }
  )
})
afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

describe('way into the editor', () => {
  it('is open to everyone, also before payments are on', () => {
    show(<EditStyleLink />)

    expect(screen.getByRole('link', { name: texts.edit })).toHaveAttribute('href', '/account/style')
  })
})

describe('what the editor offers', () => {
  it('only lets people try styles, without buying or saving, while payments are off', () => {
    show(<StyleStudio user={account} />)

    expect(buttons()).toEqual([texts.scramble])
    expect(screen.getAllByText(texts['try-only']).length).toBeGreaterThan(0)
  })

  it('leaves nothing in the browser of someone who only tries styles', () => {
    show(<StyleStudio user={account} />)

    screen.getAllByRole('button', { name: texts.scramble }).forEach((button) => fireEvent.click(button))

    expect(localStorage.getItem('profile-style')).toBeNull()
  })

  it('offers Plus, never saving without it, once payments are on', () => {
    payments.config = { token: 'live_1', priceId: 'pri_plus', isSandbox: false }
    show(<StyleStudio user={account} />)

    expect(buttons()).toEqual([texts.scramble, buy])
    expect(screen.queryByText(texts['try-only'])).toBeNull()
  })

  it('saves and removes the style of an account with Plus', () => {
    show(<StyleStudio user={withPlus} />)

    expect(buttons()).toEqual([texts.scramble, texts.save, texts.remove])
    expect(screen.queryByText(texts['try-only'])).toBeNull()
  })
})
