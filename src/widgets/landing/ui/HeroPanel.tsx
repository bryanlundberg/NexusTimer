'use client'

import { useRef } from 'react'
import { useTranslations } from 'next-intl'
import { useTransform } from 'motion/react'
import { useLandingReducedMotion } from '../model/useLandingMotion'
import { Link } from '@/shared/config/i18n/navigation'
import { Nexi } from '@/shared/ui/nexi'
import { pillGhost, pillInverse } from '../lib/pill'
import { cn } from '@/shared/lib/utils'
import { useSectionScroll } from '../model/useSectionScroll'
import SplitReveal from './SplitReveal'
import StickerField from './StickerField'
import HeroCubelets from './HeroCubelets'
import ScrollCue from './ScrollCue'
import Magnetic from './Magnetic'

const SHIMMER =
  'bg-[linear-gradient(110deg,var(--lp-highlight)_35%,var(--lp-shine)_50%,var(--lp-highlight)_65%)] bg-[length:250%_100%] bg-clip-text text-transparent animate-[lp-shimmer_4.5s_ease-in-out_2s_infinite] motion-reduce:animate-none'

export default function HeroPanel() {
  const t = useTranslations('LandingPage')
  const ref = useRef<HTMLElement>(null)
  const reduce = useLandingReducedMotion()
  const progress = useSectionScroll(ref, ['start start', 'end start'])

  const cubeletsY = useTransform(progress, [0, 1], [0, -320])
  const cueOpacity = useTransform(progress, [0, 0.12], [1, 0])

  return (
    <section ref={ref} className="pt-3 md:mx-[var(--lp-rail)]">
      <div className="lp-panel lp-sky relative isolate flex min-h-[clamp(36rem,calc(100svh-6.5rem),51rem)] origin-top items-center justify-center overflow-hidden rounded-[16px]">
        <div aria-hidden className="lp-glow" />
        <StickerField />
        <HeroCubelets y={reduce ? undefined : cubeletsY} />

        <div className="mx-auto w-full max-w-4xl px-5 pb-28 pt-24 text-center sm:px-12 lg:px-8">
          <h1 className="font-[family-name:var(--font-space-grotesk)] text-balance text-[clamp(1.875rem,8.5vw,2.25rem)] md:text-[clamp(2.25rem,5.2vw,4rem)] font-medium leading-[1.05] tracking-[-0.04em]">
            <SplitReveal
              segments={[{ text: t('hero.title-before') }, { text: t('hero.title-highlight'), className: SHIMMER }]}
              delay={0.08}
            />
          </h1>
          <p
            className="lp-rise mx-auto mt-5 max-w-2xl text-pretty text-base leading-relaxed sm:text-lg text-muted-foreground md:text-xl"
            style={{ animationDelay: '0.35s' }}
          >
            {t('hero.subtitle')}
          </p>
          <div
            className="lp-rise mt-8 flex flex-wrap items-center justify-center gap-3"
            style={{ animationDelay: '0.45s' }}
          >
            <Magnetic>
              <Link href="/app" className={cn(pillInverse, 'group relative overflow-hidden')}>
                <span
                  aria-hidden
                  className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/3 skew-x-[-20deg] bg-[linear-gradient(90deg,transparent,oklch(1_0_0/18%),transparent)] animate-[lp-sweep_3.2s_ease-in-out_2.2s_infinite] motion-reduce:hidden"
                />
                <Nexi state="hello" size={22} className="-ml-1" />
                {t('hero.cta-primary')}
              </Link>
            </Magnetic>
            <Magnetic>
              <Link href="/algorithms" className={pillGhost}>
                {t('hero.cta-secondary')}
              </Link>
            </Magnetic>
          </div>
        </div>

        <ScrollCue opacity={cueOpacity} />
      </div>
    </section>
  )
}
