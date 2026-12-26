import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { NextIntlClientProvider } from 'next-intl'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import messages from '../messages/en.json'
import RefundPolicyPage, { metadata as refundMetadata } from '@/app/[locale]/(legal)/refund-policy/page'
import { PlusOffer } from '@/features/buy-plus/ui/PlusOffer'
import { pricingMessages } from '@/shared/config/i18n/messageScopes'
import { PLUS_PRICE, REFUND_DAYS } from '@/shared/config/plus'
import { PRICING_SETS } from '@/widgets/pricing/model/sampleProfile'
import { PricingShowcase } from '@/widgets/pricing/ui/PricingShowcase'

const messagesDir = path.resolve(__dirname, '../messages')
const locales = readdirSync(messagesDir).filter((file) => file.endsWith('.json'))

const show = (ui: React.ReactElement, texts: object = messages) =>
  render(
    <NextIntlClientProvider locale="en" messages={texts as never}>
      {ui}
    </NextIntlClientProvider>
  )

const showPage = () =>
  show(
    <PricingShowcase>
      <p>facts</p>
    </PricingShowcase>,
    pricingMessages(messages)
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

beforeEach(() => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    }
  )
})

describe('pricing page', () => {
  it('says the price once and sends people to try it before paying', () => {
    showPage()

    const title = screen.getByRole('heading', { level: 1 })
    expect(title.textContent?.trim()).toBe(`Plus: ${PLUS_PRICE}, once and forever`)
    const links = screen.getAllByRole('link', { name: messages.PricingPage.cta })
    expect(links).toHaveLength(2)
    for (const link of links) expect(link).toHaveAttribute('href', '/account/style')
  })

  it('dresses the whole page in the picked style', () => {
    showPage()
    const picker = within(screen.getByRole('group', { name: messages.PricingPage.try }))
    const [first, second] = PRICING_SETS
    const hero = screen.getByRole('heading', { level: 1 }).closest('section')!
    const closing = screen.getByRole('heading', { name: messages.PricingPage.closing }).parentElement!
    const before = [hero.getAttribute('style'), closing.getAttribute('style')]

    expect(picker.getAllByRole('radio')).toHaveLength(PRICING_SETS.length)
    expect(picker.getByRole('radio', { name: first.label })).toBeChecked()

    fireEvent.click(picker.getByRole('radio', { name: second.label }))

    expect(picker.getByRole('radio', { name: second.label })).toBeChecked()
    expect(hero.getAttribute('style')).not.toBe(before[0])
    expect(closing.getAttribute('style')).not.toBe(before[1])
  })

  it('counts the real pieces', () => {
    showPage()
    const { parts } = messages.PricingPage

    for (const [title, count] of [
      [parts.frames.title, 15],
      [parts.plates.title, 24],
      [parts.colors.title, 16],
      [parts.names.title, 5],
      [parts.finishes.title, 8],
      [parts.effects.title, 7],
      [parts.emblems.title, 6]
    ]) {
      expect(screen.getByRole('heading', { level: 3, name: `${title} ${count}` })).toBeInTheDocument()
    }
  })
})

describe.each(locales)('pricing texts (%s)', (file) => {
  const texts = JSON.parse(readFileSync(path.join(messagesDir, file), 'utf8')) as typeof messages

  it('take the price from the settings', () => {
    const { title, facts } = texts.PricingPage

    expect(title).toContain('{price}')
    expect(facts.payment.text).toContain('{price}')
    expect(JSON.stringify([texts.PricingPage, texts.Index.Plus, texts.Metadata.pages.pricing])).not.toMatch(/\d+\s*USD/)
  })

  it('link the refund policy and the terms', () => {
    expect(texts.PricingPage.facts.seller.text).toMatch(/<policy>[^<]+<\/policy>/)
    expect(texts.Index.Plus.legal).toMatch(/<terms>[^<]+<\/terms>/)
    expect(texts.Index.Plus.legal).toMatch(/<refund>[^<]+<\/refund>/)
  })
})

describe('before paying', () => {
  it('shows the terms and the refund policy without leaving the design', () => {
    show(<PlusOffer />)

    for (const [name, href] of [
      ['Terms of Service', '/terms-of-service'],
      ['Refund Policy', '/refund-policy']
    ]) {
      const link = screen.getByRole('link', { name })
      expect(link).toHaveAttribute('href', href)
      expect(link).toHaveAttribute('target', '_blank')
    }
  })
})

describe('refund policy', () => {
  it('gives the same days everywhere, never fewer than the 14 Paddle asks for', () => {
    const { container } = show(<RefundPolicyPage />)

    expect(REFUND_DAYS).toBeGreaterThanOrEqual(14)
    expect(screen.getByRole('heading', { level: 2, name: `After ${REFUND_DAYS} days` })).toBeInTheDocument()
    expect(container).toHaveTextContent(`within ${REFUND_DAYS} days of your purchase`)
    expect(refundMetadata.description).toContain(`${REFUND_DAYS} days`)
    expect([...refundMetadata.description!].length).toBeLessThanOrEqual(160)
  })

  it('leaves each request to Paddle, without promising the money or ruling a refund out', () => {
    const { container } = show(<RefundPolicyPage />)

    expect(screen.getAllByRole('link', { name: 'paddle.net' })[0]).toHaveAttribute('href', 'https://paddle.net')
    expect(screen.getByRole('link', { name: 'Refund Policy' })).toHaveAttribute(
      'href',
      'https://www.paddle.com/legal/refund-policy'
    )
    expect(container).not.toHaveTextContent(/all your money|no questions|final sale|sales are final|no refunds/i)
  })
})
