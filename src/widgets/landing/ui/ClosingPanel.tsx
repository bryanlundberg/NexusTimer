'use client'

import Image from 'next/image'
import { useTranslations } from 'next-intl'
import { Link } from '@/shared/config/i18n/navigation'
import { cn } from '@/shared/lib/utils'
import { pillGhost, pillInverse } from '../lib/pill'
import ScrollScale from './ScrollScale'
import CursorSpotlight from './CursorSpotlight'
import SplitReveal from './SplitReveal'
import Reveal from './Reveal'
import Magnetic from './Magnetic'

export default function ClosingPanel() {
  const t = useTranslations('LandingPage')

  return (
    <section className="pt-8 md:pt-10">
      <ScrollScale>
        <div className="lp-panel lp-sky relative isolate flex min-h-[27rem] items-center justify-center overflow-hidden rounded-[16px]">
          <div aria-hidden className="lp-glow lp-glow-top" />
          <CursorSpotlight size={640} />
          <div className="mx-auto w-full max-w-3xl px-5 pb-16 pt-24 text-center sm:px-10 lg:py-20">
            <h2 className="font-[family-name:var(--font-space-grotesk)] text-balance text-[clamp(2.125rem,5vw,4rem)] font-medium leading-[1.07] tracking-[-0.04em]">
              <SplitReveal segments={[{ text: t('cta.title') }]} stagger={0.08} onView />
            </h2>
            <Reveal delay={0.3}>
              <p className="mx-auto mt-5 max-w-xl text-pretty text-lg md:text-xl text-muted-foreground">
                {t('cta.subtitle')}
              </p>
            </Reveal>
            <Reveal delay={0.45} className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Magnetic>
                <Link href="/app" className={cn(pillInverse, 'group')}>
                  <Image
                    src="/landing/cube.gif"
                    alt=""
                    width={20}
                    height={20}
                    unoptimized
                    style={{ width: 20, height: 20 }}
                    className="transition-transform duration-300 group-hover:rotate-[18deg]"
                  />
                  {t('cta.primary')}
                </Link>
              </Magnetic>
              <Magnetic>
                <Link href="/options?redirect=import" className={pillGhost}>
                  {t('cta.secondary')}
                </Link>
              </Magnetic>
            </Reveal>
          </div>
        </div>
      </ScrollScale>
    </section>
  )
}
