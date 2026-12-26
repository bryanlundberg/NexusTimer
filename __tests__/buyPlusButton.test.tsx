import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { NextIntlClientProvider } from 'next-intl'
import { afterEach, describe, expect, it, vi } from 'vitest'
import messages from '../messages/en.json'
import type { BuyStage } from '@/features/buy-plus/model/useBuyPlus'
import { PlusActions } from '@/features/profile-style-studio/ui/PlusActions'
import { PLUS_PRICE } from '@/shared/config/plus'

const onBuy = vi.fn()

const showActions = (stage: BuyStage) =>
  render(
    <NextIntlClientProvider locale="en" messages={messages}>
      <PlusActions stage={stage} onScramble={vi.fn()} onBuy={onBuy} />
    </NextIntlClientProvider>
  )

afterEach(cleanup)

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
