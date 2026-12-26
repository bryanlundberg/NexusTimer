'use client'

import { useTranslations } from 'next-intl'
import { Link } from '@/shared/config/i18n/navigation'
import SplitReveal from './SplitReveal'
import Reveal from './Reveal'
import CornerHandles from './CornerHandles'
import PlanColumn from './PlanColumn'
import { PLUS_PRICE } from '@/shared/config/plus'

const PLUS_PARTS = ['frames', 'plates', 'colors', 'names', 'finishes', 'emblems', 'effects'] as const

export default function OpenSourceSection() {
  const t = useTranslations('LandingPage')
  const tPlus = useTranslations('PricingPage')
  const tPages = useTranslations('Metadata.pages')

  return (
    <section className="px-4 pt-20 md:px-0 md:pt-28">
      <div className="mx-auto max-w-3xl text-center">
        <h2 className="font-[family-name:var(--font-space-grotesk)] text-balance text-4xl font-medium tracking-[-0.035em] md:text-6xl">
          <SplitReveal segments={[{ text: t('free.title') }]} onView />
        </h2>
        <Reveal delay={0.25}>
          <p className="mt-5 text-balance text-base text-muted-foreground md:text-lg">
            {t.rich('free.subtitle', {
              plus: (text) => (
                <Link href="/pricing" className="text-foreground underline underline-offset-4">
                  {text}
                </Link>
              )
            })}
          </p>
        </Reveal>
      </div>

      <div className="relative mt-14 grid gap-px border border-border bg-border sm:grid-cols-2 md:mt-20 md:border-x-0">
        <CornerHandles />
        <PlanColumn
          name={t('free.free-name')}
          sub={t('free.free-sub')}
          value="$0"
          unit={t('free.forever')}
          chips={[
            tPages('timer.title'),
            'Smart cube',
            t('footer.algorithms'),
            t('footer.multiplayer'),
            t('free.backups'),
            t('free.no-ads'),
            t('free.open-name')
          ]}
          action={{ href: '/app', label: t('hero.cta-primary') }}
        />
        <PlanColumn
          name="Plus"
          sub={tPlus('facts.payment.title')}
          value={PLUS_PRICE}
          chips={PLUS_PARTS.map((part) => tPlus(`parts.${part}.title`))}
          action={{ href: '/pricing', label: tPlus('parts.title') }}
        />
      </div>
    </section>
  )
}
