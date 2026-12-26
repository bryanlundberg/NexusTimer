import type { Metadata } from 'next'
import { englishPageMetadata } from '@/shared/config/i18n/pageMetadata'
import { REFUND_DAYS } from '@/shared/config/plus'
import { H2, LegalBody, Li, Para } from '@/shared/ui/typography/Typography'
import LegalHero from '@/app/[locale]/(legal)/_components/LegalHero'

export const metadata: Metadata = englishPageMetadata(
  '/refund-policy',
  'Refund Policy - Nexus Timer',
  `How refunds work for NexusTimer Plus: ${REFUND_DAYS} days from your purchase to ask Paddle, what happens after a refund and who to contact.`
)

const SUPPORT_EMAIL = 'contact.nexustimer@gmail.com'

export default function RefundPolicyPage() {
  const mailto = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent('Plus refund request')}`

  return (
    <>
      <LegalHero title="Refund Policy" intro="Last updated: December 25, 2026" />

      <LegalBody>
        <Para>
          <a className="underline" href="/pricing">
            Plus
          </a>{' '}
          is a one-time purchase that changes how your NexusTimer profile looks. You can design and try every style for
          free, so please do that before you buy. If you still change your mind, you can ask for a refund within{' '}
          {REFUND_DAYS} days of your purchase.
        </Para>

        <H2>How to ask for a refund</H2>
        <Para>
          Ask Paddle, the company that sells Plus, at{' '}
          <a className="underline" href="https://paddle.net" target="_blank" rel="noreferrer">
            paddle.net
          </a>{' '}
          or through the support link in your receipt. If you cannot find your purchase, email us at{' '}
          <a className="underline" href={mailto}>
            {SUPPORT_EMAIL}
          </a>{' '}
          with the order number or the address you used to pay, and we will help you find it.
        </Para>
        <Para>
          Paddle reviews each request under its{' '}
          <a className="underline" href="https://www.paddle.com/legal/refund-policy" target="_blank" rel="noreferrer">
            Refund Policy
          </a>{' '}
          and the law where you live. Asking for a refund does not guarantee that you will get one.
        </Para>

        <H2>What happens after a refund</H2>
        <ul className="list-disc pl-6">
          <Li>
            The money goes back to the same payment method whenever possible. It can take up to 14 days after the refund
            is approved.
          </Li>
          <Li>Plus is removed from your account and other people stop seeing your style.</Li>
          <Li>Your account, solves, statistics, friends and backups stay as they are.</Li>
        </ul>

        <H2>{`After ${REFUND_DAYS} days`}</H2>
        <Para>
          After {REFUND_DAYS} days you can only get a refund if Plus does not work as described and we cannot fix it, or
          if the law where you live gives you the right to one.
        </Para>

        <H2>Your legal rights</H2>
        <Para>
          Some places give you a legal right to withdraw from an online purchase, for example within 14 days in the
          European Union and the United Kingdom. Nothing in this policy limits the rights you have as a consumer where
          you live.
        </Para>

        <H2>Charges you do not recognize</H2>
        <Para>
          Purchases show up on your card or bank statement under the name PADDLE.NET. If you see a charge you do not
          recognize, look it up at{' '}
          <a className="underline" href="https://paddle.net" target="_blank" rel="noreferrer">
            paddle.net
          </a>{' '}
          or email us before you dispute it with your bank, and we will help you find out what it is.
        </Para>

        <H2>Who sells Plus</H2>
        <Para>
          Our order process is conducted by our online reseller Paddle.com. Paddle.com is the Merchant of Record for all
          our orders: it charges you, sends your receipt and issues refunds. Its{' '}
          <a className="underline" href="https://www.paddle.com/legal/buyer-terms" target="_blank" rel="noreferrer">
            Buyer Terms
          </a>{' '}
          also apply to your purchase.
        </Para>

        <H2>Contact</H2>
        <Para>If you have any question about a purchase or a refund, email us at {SUPPORT_EMAIL}.</Para>
      </LegalBody>
    </>
  )
}
