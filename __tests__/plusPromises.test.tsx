import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { cleanup, render, screen } from '@testing-library/react'
import { NextIntlClientProvider } from 'next-intl'
import { afterEach, describe, expect, it } from 'vitest'
import messages from '../messages/en.json'
import AccountDeletionPage from '@/app/[locale]/(legal)/account-deletion/page'
import PrivacyPolicyPage from '@/app/[locale]/(legal)/privacy-policy/page'
import TosPage from '@/app/[locale]/(legal)/terms-of-service/page'
import { REFUND_DAYS } from '@/shared/config/plus'
import OpenSourceSection from '@/widgets/landing/ui/OpenSourceSection'

const PADDLE_TERMS =
  'Our order process is conducted by our online reseller Paddle.com. Paddle.com is the Merchant of Record for all our orders. Paddle provides all customer service inquiries and handles returns.'

const messagesDir = path.resolve(__dirname, '../messages')
const locales = readdirSync(messagesDir).filter((file) => file.endsWith('.json'))

const show = (ui: React.ReactElement) =>
  render(
    <NextIntlClientProvider locale="en" messages={messages}>
      {ui}
    </NextIntlClientProvider>
  )

afterEach(cleanup)

describe.each(locales)('landing texts (%s)', (file) => {
  const { free, faq } = (JSON.parse(readFileSync(path.join(messagesDir, file), 'utf8')) as typeof messages).LandingPage

  it('name Plus next to what is free', () => {
    expect(free.subtitle).toMatch(/<plus>[^<]+<\/plus>/)
    expect(faq.a1).toContain('Plus')
  })

  it('keep the answer plain, because search engines read it too', () => {
    expect(faq.a1).not.toMatch(/[<>{}]/)
  })
})

describe('what the site says about Plus', () => {
  it('links the prices from the free block of the landing', () => {
    show(<OpenSourceSection />)

    expect(screen.getByRole('link', { name: 'Plus' })).toHaveAttribute('href', '/pricing')
  })

  it('has the sentence Paddle asks for and the refund days in the terms', () => {
    const { container } = show(<TosPage />)

    expect(container).toHaveTextContent(PADDLE_TERMS)
    expect(container).toHaveTextContent(`within ${REFUND_DAYS} days of your purchase`)
    expect(container).not.toHaveTextContent(/all your money/i)
    expect(container).not.toHaveTextContent(/does not offer purchases|because the service is free/i)
  })

  it('says that taxes are added to the price', () => {
    const { container } = show(<TosPage />)

    expect(container).toHaveTextContent('page does not include taxes')
    for (const text of [messages.PricingPage.facts.payment.text, messages.Index.Plus.offer]) {
      expect(text).toContain('plus tax')
    }
  })

  it('numbers the sections of the terms in order', () => {
    show(<TosPage />)
    const numbers = screen
      .getAllByRole('heading', { level: 2 })
      .map(({ textContent }) => Number.parseInt(textContent ?? '', 10))
      .filter(Number.isFinite)

    expect(numbers).toEqual(numbers.map((_, index) => index + 1))
  })

  it('names Paddle in the privacy policy', () => {
    const { container } = show(<PrivacyPolicyPage />)

    expect(container).toHaveTextContent('Paddle, which sells Plus and takes the payment, if you buy it.')
    expect(screen.getByRole('link', { name: 'Privacy Notice' })).toHaveAttribute(
      'href',
      'https://www.paddle.com/legal/privacy'
    )
  })

  it('says what happens to a purchase when the account is deleted', () => {
    const { container } = show(<AccountDeletionPage />)

    expect(container).toHaveTextContent('Deleting your account does not refund it')
    expect(screen.getByRole('link', { name: 'Refund Policy' })).toHaveAttribute('href', '/refund-policy')
  })
})
