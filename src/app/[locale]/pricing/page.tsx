import type { Metadata } from 'next'
import { getMessages } from 'next-intl/server'
import { pricingMessages } from '@/shared/config/i18n/messageScopes'
import { localizedPageMetadata } from '@/shared/config/i18n/pageMetadata'
import { MessagesScope } from '@/shared/ui/messages-scope/MessagesScope'
import { frame } from '@/widgets/landing/lib/rails'
import FooterSlab from '@/widgets/landing/ui/FooterSlab'
import LandingFooter from '@/widgets/landing/ui/LandingFooter'
import LandingHeader from '@/widgets/landing/ui/LandingHeader'
import { PricingFacts } from '@/widgets/pricing/ui/PricingFacts'
import { PricingShowcase } from '@/widgets/pricing/ui/PricingShowcase'

export function generateMetadata(): Promise<Metadata> {
  return localizedPageMetadata('pricing', '/pricing')
}

export default async function PricingPage() {
  const messages = await getMessages()

  return (
    <MessagesScope messages={pricingMessages(messages)}>
      <div className="lp-root lp-night min-h-dvh overflow-x-clip text-foreground">
        <div className={frame}>
          <LandingHeader pinnedBrand={false} />
          <main className="pt-2 [word-break:auto-phrase] [&:lang(ko)]:break-keep">
            <PricingShowcase>
              <PricingFacts />
            </PricingShowcase>
          </main>
        </div>
        <FooterSlab>
          <LandingFooter />
        </FooterSlab>
      </div>
    </MessagesScope>
  )
}
