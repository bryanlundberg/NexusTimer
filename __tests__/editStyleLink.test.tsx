import { cleanup, render, screen } from '@testing-library/react'
import { NextIntlClientProvider } from 'next-intl'
import type { ReactNode } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import messages from '../messages/en.json'

let plus: { since: number } | undefined

vi.mock('@/entities/user/model/useUser', () => ({ useUser: () => ({ data: { _id: 'user-1', plus } }) }))
vi.mock('@/shared/config/i18n/navigation', () => ({
  Link: ({ href, children }: { href: string; children: ReactNode }) => <a href={href}>{children}</a>
}))

const show = async (env: string, token = '') => {
  vi.resetModules()
  vi.stubEnv('NODE_ENV', env)
  vi.stubEnv('NEXT_PUBLIC_PADDLE_CLIENT_TOKEN', token)
  vi.stubEnv('NEXT_PUBLIC_PADDLE_PRICE_ID', token && 'pri_1')
  const { EditStyleLink } = await import('@/features/account-profile/ui/EditStyleLink')
  render(
    <NextIntlClientProvider locale="en" messages={messages}>
      <EditStyleLink userId="user-1" />
    </NextIntlClientProvider>
  )
  return screen.queryByRole('link', { name: 'Edit style' })
}

beforeEach(() => {
  plus = undefined
})
afterEach(() => {
  cleanup()
  vi.unstubAllEnvs()
})

describe('edit style button of the account page', () => {
  it('stays hidden in production until Paddle approves the site', async () => {
    expect(await show('production')).toBeNull()
  })

  it('stays hidden in production with the sandbox keys', async () => {
    expect(await show('production', 'test_abc')).toBeNull()
  })

  it('appears in production with the live keys', async () => {
    expect((await show('production', 'live_abc'))?.getAttribute('href')).toBe('/account/style')
  })

  it('appears for an account that already has Plus', async () => {
    plus = { since: 1 }
    expect(await show('production')).not.toBeNull()
  })

  it('appears while developing', async () => {
    expect(await show('development')).not.toBeNull()
  })
})
