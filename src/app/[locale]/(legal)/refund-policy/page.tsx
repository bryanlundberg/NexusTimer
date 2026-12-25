import type { Metadata } from 'next'
import { englishPageMetadata } from '@/shared/config/i18n/pageMetadata'
import { REFUND_DAYS } from '@/shared/config/plus'
import { H2, LegalBody, Li, Para } from '@/shared/ui/typography/Typography'
import LegalHero from '@/app/[locale]/(legal)/_components/LegalHero'

export const metadata: Metadata = englishPageMetadata(
  '/refund-policy',
  'Refund Policy - Nexus Timer',
  `Get all your money back within ${REFUND_DAYS} days of buying NexusTimer Plus. How to ask for a refund, what happens next and who to contact.`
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
          is a one-time purchase that changes how your NexusTimer profile looks. If you change your mind, you can get
          all your money back within {REFUND_DAYS} days of your purchase. You do not have to give a reason.
        </Para>

        <H2>How to ask for a refund</H2>
        <Para>Use whichever is easier for you:</Para>
        <ul className="list-disc pl-6">
          <Li>
            Email us at{' '}
            <a className="underline" href={mailto}>
              {SUPPORT_EMAIL}
            </a>{' '}
            from the address you used to pay, or include the order number from your receipt so we can find your
            purchase.
          </Li>
          <Li>
            Ask Paddle, the company that processes the payment, at{' '}
            <a className="underline" href="https://paddle.net" target="_blank" rel="noreferrer">
              paddle.net
            </a>{' '}
            or through the support link in your receipt.
          </Li>
        </ul>

        <H2>What happens next</H2>
        <ul className="list-disc pl-6">
          <Li>
            You get back the full amount you paid, taxes included, to the same payment method whenever possible. It can
            take up to 14 days after the refund is approved.
          </Li>
          <Li>Plus is removed from your account and other people stop seeing your style.</Li>
          <Li>Your account, solves, statistics, friends and backups stay as they are.</Li>
        </ul>

        <H2>{`After ${REFUND_DAYS} days`}</H2>
        <Para>
          After {REFUND_DAYS} days the purchase is final, unless Plus does not work as described and we cannot fix it,
          or the law where you live gives you the right to a refund.
        </Para>

        <H2>Fraud and abuse</H2>
        <Para>
          We can refuse a refund when there is evidence of fraud, or when someone keeps buying Plus and asking for the
          money back.
        </Para>

        <H2>Your legal rights</H2>
        <Para>
          Some places give you a legal right to withdraw from an online purchase, for example within 14 days in the
          European Union and the United Kingdom. This policy adds to the rights you have as a consumer where you live
          and never limits them.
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
          our orders: it charges you, sends your receipt and issues the refund. Its{' '}
          <a className="underline" href="https://www.paddle.com/legal/buyer-terms" target="_blank" rel="noreferrer">
            Buyer Terms
          </a>{' '}
          and{' '}
          <a className="underline" href="https://www.paddle.com/legal/refund-policy" target="_blank" rel="noreferrer">
            Refund Policy
          </a>{' '}
          also apply to your purchase. Where our policy gives you more time or more rights, ours applies.
        </Para>

        <H2>Contact</H2>
        <Para>If you have any question about a purchase or a refund, email us at {SUPPORT_EMAIL}.</Para>
      </LegalBody>
    </>
  )
}
