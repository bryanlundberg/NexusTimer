import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { NextIntlClientProvider } from 'next-intl'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import messages from '../messages/en.json'
import { landingMessages } from '@/shared/config/i18n/messageScopes'
import { PlateBackdrop } from '@/entities/profile-style/ui/PlateBackdrop'
import { PLUS_PRICE } from '@/shared/config/plus'
import { SHOWCASE_CUBERS } from '@/widgets/landing/model/plusShowcase'
import OpenSourceSection from '@/widgets/landing/ui/OpenSourceSection'
import PlusStage from '@/widgets/landing/ui/PlusStage'

const show = (ui: React.ReactElement) =>
  render(
    <NextIntlClientProvider locale="en" messages={landingMessages(messages) as never}>
      {ui}
    </NextIntlClientProvider>
  )

beforeEach(() => {
  vi.stubGlobal(
    'matchMedia',
    vi.fn(() => ({ matches: true }))
  )
})
afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

describe('Plus on the landing', () => {
  it('dresses the stage in the design of the picked card', () => {
    show(<PlusStage />)
    const stage = screen.getByRole('group', { name: messages.PricingPage.try })
    const before = stage.getAttribute('style')
    const [first, second] = SHOWCASE_CUBERS

    expect(screen.getByRole('radio', { name: first.set.label })).toBeChecked()
    fireEvent.click(screen.getByRole('radio', { name: second.set.label }))

    expect(screen.getByRole('radio', { name: second.set.label })).toBeChecked()
    expect(stage.getAttribute('style')).not.toBe(before)
  })

  it('draws every pane of the glass background', () => {
    const { container } = show(<PlateBackdrop plate="glass" seed="ori" wide />)

    for (const path of container.querySelectorAll('path')) expect(path.getAttribute('d')).not.toContain('MZ')
  })

  it('shows the price next to the free plan', () => {
    const { container } = show(<OpenSourceSection />)

    expect(container.textContent).toContain(PLUS_PRICE)
    expect(screen.getByRole('link', { name: messages.PricingPage.parts.title })).toHaveAttribute('href', '/pricing')
    expect(container).not.toHaveTextContent(/sponsor/i)
  })
})
