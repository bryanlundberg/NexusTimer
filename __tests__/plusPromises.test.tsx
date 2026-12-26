import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { cleanup, render, screen } from '@testing-library/react'
import { NextIntlClientProvider } from 'next-intl'
import { afterEach, describe, expect, it } from 'vitest'
import messages from '../messages/en.json'
import AccountDeletionPage from '@/app/[locale]/(legal)/account-deletion/page'
import PrivacyPolicyPage from '@/app/[locale]/(legal)/privacy-policy/page'
import TosPage from '@/app/[locale]/(legal)/terms-of-service/page'
import OpenSourceSection from '@/widgets/landing/ui/OpenSourceSection'

const POLAR_TERMS =
  'Plus is sold by Polar Software, Inc., the authorized reseller and Merchant of Record for all our orders.'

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

  it('says who sells Plus and that sales are final in the terms', () => {
    const { container } = show(<TosPage />)

    expect(container).toHaveTextContent(POLAR_TERMS)
    expect(container).toHaveTextContent('All sales are final')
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

  it('names Polar in the privacy policy', () => {
    const { container } = show(<PrivacyPolicyPage />)

    expect(container).toHaveTextContent('Polar, which sells Plus and takes the payment, if you buy it.')
    expect(screen.getByRole('link', { name: 'Privacy Policy' })).toHaveAttribute(
      'href',
      'https://polar.sh/legal/privacy-policy'
    )
  })

  it('says what happens to a purchase when the account is deleted', () => {
    const { container } = show(<AccountDeletionPage />)

    expect(container).toHaveTextContent('Deleting your account does not refund it')
    expect(screen.getByRole('link', { name: 'Refund Policy' })).toHaveAttribute('href', '/refund-policy')
  })
})
