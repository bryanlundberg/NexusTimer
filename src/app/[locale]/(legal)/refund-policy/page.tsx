import type { Metadata } from 'next'
import { englishPageMetadata } from '@/shared/config/i18n/pageMetadata'
import { H2, LegalBody, Li, Para } from '@/shared/ui/typography/Typography'
import LegalHero from '@/app/[locale]/(legal)/_components/LegalHero'
import { SUPPORT_EMAIL } from '@/shared/config/support'

export const metadata: Metadata = englishPageMetadata(
  '/refund-policy',
  'Refund Policy - Nexus Timer',
  'NexusTimer Plus is a final sale: try every style for free first. See the few cases where a payment is returned and who to contact.'
)

export default function RefundPolicyPage() {
  const mailto = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent('Plus purchase help')}`

  return (
    <>
      <LegalHero title="Refund Policy" intro="Last updated: December 26, 2026" />

      <LegalBody>
        <Para>
          <a className="underline" href="/pricing">
            Plus
          </a>{' '}
          is a one-time purchase that changes how your NexusTimer profile looks. You can design and try every style for
          free, so please do that before you buy: all sales are final, and we do not offer refunds if you change your
          mind.
        </Para>

        <H2>When we do return a payment</H2>
        <ul className="list-disc pl-6">
          <Li>You were charged twice or the wrong amount.</Li>
          <Li>Someone paid without the permission of the owner of the card.</Li>
          <Li>Plus does not work as described and we cannot fix it.</Li>
          <Li>The law where you live gives you the right to a refund.</Li>
        </ul>
        <Para>
          If this is your case, email us at{' '}
          <a className="underline" href={mailto}>
            {SUPPORT_EMAIL}
          </a>{' '}
          with the order number from your receipt or the address you used to pay. Polar, the company that sells Plus,
          returns the money, and it can also decide to refund a purchase itself.
        </Para>

        <H2>What happens after a refund</H2>
        <ul className="list-disc pl-6">
          <Li>
            The money goes back to the same payment method whenever possible. Your bank can take several days to show
            it.
          </Li>
          <Li>Plus is removed from your account and other people stop seeing your style.</Li>
          <Li>Your account, solves, statistics, friends and backups stay as they are.</Li>
        </ul>

        <H2>Your legal rights</H2>
        <Para>
          Some places give you a legal right to withdraw from an online purchase, for example within 14 days in the
          European Union and the United Kingdom. Nothing in this policy limits the rights you have as a consumer where
          you live.
        </Para>

        <H2>Charges you do not recognize</H2>
        <Para>
          Polar charges your card, so its name may show up on your card or bank statement. If you see a charge you do
          not recognize, email us before you dispute it with your bank, and we will help you find out what it is.
        </Para>

        <H2>Who sells Plus</H2>
        <Para>
          Plus is sold by Polar Software, Inc., the authorized reseller and Merchant of Record for all our orders: it
          charges you, collects the taxes and sends your receipt. Its{' '}
          <a className="underline" href="https://polar.sh/legal/checkout-buyer-terms" target="_blank" rel="noreferrer">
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
