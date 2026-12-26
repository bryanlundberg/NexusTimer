import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { NextIntlClientProvider } from 'next-intl'
import { SWRConfig } from 'swr'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import messages from '../messages/en.json'
import { DEFAULT_STYLE } from '@/entities/profile-style/lib/normalizeStyle'
import { useProfileStyleStore } from '@/entities/profile-style/model/useProfileStyleStore'
import { EditStyleLink } from '@/features/account-profile/ui/EditStyleLink'
import type { BuyStage } from '@/features/buy-plus/model/useBuyPlus'
import { PlusActions } from '@/features/profile-style-studio/ui/PlusActions'
import { PLUS_PRICE } from '@/shared/config/plus'

const payments = vi.hoisted(() => ({ config: null as object | null }))

vi.mock('@/shared/config/paddle', () => ({
  get paddleConfig() {
    return payments.config
  }
}))

const show = (ui: React.ReactElement) =>
  render(
    <NextIntlClientProvider locale="en" messages={messages}>
      <SWRConfig value={{ provider: () => new Map(), fetcher: () => null }}>{ui}</SWRConfig>
    </NextIntlClientProvider>
  )

const onBuy = vi.fn()

const showActions = (stage: BuyStage) =>
  show(<PlusActions canRemove stage={stage} onScramble={vi.fn()} onRemove={vi.fn()} onBuy={onBuy} />)

beforeEach(() => {
  payments.config = null
  useProfileStyleStore.setState({ saved: {} })
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json({ _id: 'user-1' })))
})
afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

describe('buy Plus button', () => {
  it('says the price and starts the payment', () => {
    showActions('idle')

    fireEvent.click(screen.getByRole('button', { name: `Get Plus for ${PLUS_PRICE}` }))

    expect(onBuy).toHaveBeenCalledTimes(1)
  })

  it('cannot be pressed twice, nor the design changed, while the payment is running', () => {
    showActions('paying')
    for (const button of screen.getAllByRole('button')) expect(button).toBeDisabled()

    cleanup()
    showActions('activating')
    expect(screen.getByRole('button', { name: messages.Index.Plus.activating })).toBeDisabled()
  })
})

describe('way into the editor', () => {
  it('stays hidden without Plus until payments are on, even with a draft in this browser', () => {
    useProfileStyleStore.getState().save('user-1', { style: DEFAULT_STYLE, months: 0 })
    show(<EditStyleLink userId="user-1" />)
    expect(screen.queryByRole('link')).toBeNull()

    cleanup()
    payments.config = { token: 'live_1', priceId: 'pri_plus', isSandbox: false }
    show(<EditStyleLink userId="user-1" />)
    expect(screen.getByRole('link', { name: messages.Index.ProfileStyle.edit })).toHaveAttribute(
      'href',
      '/account/style'
    )
  })
})
