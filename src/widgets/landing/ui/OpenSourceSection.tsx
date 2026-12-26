'use client'

import { useTranslations } from 'next-intl'
import { Link } from '@/shared/config/i18n/navigation'
import SplitReveal from './SplitReveal'
import Reveal from './Reveal'
import CornerHandles from './CornerHandles'
import PlanColumn from './PlanColumn'
import { SUPPORT_EMAIL } from '@/shared/config/support'

const SPONSOR_MAIL = `mailto:${SUPPORT_EMAIL}?subject=Sponsor%20NexusTimer`

export default function OpenSourceSection() {
  const t = useTranslations('LandingPage')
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
          name={t('free.sponsor-name')}
          sub={t('free.sponsor-sub')}
          value={t('free.sponsor-value')}
          chips={[t('free.chip-badge'), t('free.chip-servers'), t('free.chip-features')]}
          action={{ href: SPONSOR_MAIL, label: t('free.sponsor-cta') }}
        />
      </div>
    </section>
  )
}
