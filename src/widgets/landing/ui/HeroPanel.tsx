'use client'

import { useRef } from 'react'
import { useTranslations } from 'next-intl'
import { useTransform } from 'motion/react'
import * as m from 'motion/react-m'
import { Link } from '@/shared/config/i18n/navigation'
import { Nexi } from '@/shared/ui/nexi'
import { pillGhost, pillInverse } from '../lib/pill'
import { cn } from '@/shared/lib/utils'
import { useSectionScroll } from '../model/useSectionScroll'
import { useLandingReducedMotion } from '../model/useLandingReducedMotion'
import SplitReveal from './SplitReveal'
import StickerField from './StickerField'
import HeroCubelets from './HeroCubelets'
import ScrollCue from './ScrollCue'
import Magnetic from './Magnetic'

const SHIMMER =
  'bg-[linear-gradient(110deg,oklch(0.99_0.004_262)_35%,oklch(0.9_0.1_220)_50%,oklch(0.99_0.004_262)_65%)] bg-[length:250%_100%] bg-clip-text text-transparent animate-[lp-shimmer_4.5s_ease-in-out_2s_infinite] motion-reduce:animate-none'

export default function HeroPanel() {
  const t = useTranslations('LandingPage')
  const ref = useRef<HTMLElement>(null)
  const reduce = useLandingReducedMotion()
  const progress = useSectionScroll(ref, ['start start', 'end start'])

  const contentY = useTransform(progress, [0, 1], [0, -180])
  const contentOpacity = useTransform(progress, [0, 0.65], [1, 0])
  const contentScale = useTransform(progress, [0, 1], [1, 0.92])
  const contentBlur = useTransform(progress, [0, 0.7], ['blur(0px)', 'blur(10px)'])
  const panelScale = useTransform(progress, [0, 1], [1, 0.95])
  const cubeletsY = useTransform(progress, [0, 1], [0, -320])
  const cueOpacity = useTransform(progress, [0, 0.12], [1, 0])

  return (
    <section ref={ref} className="pt-2">
      <m.div
        style={reduce ? undefined : { scale: panelScale }}
        className="lp-panel relative isolate flex min-h-[calc(100dvh-104px-var(--lp-notice,0px))] origin-top items-center justify-center overflow-hidden rounded-[16px]"
      >
        <div aria-hidden className="lp-glow" />
        <StickerField />
        <HeroCubelets y={reduce ? undefined : cubeletsY} />

        <m.div
          style={
            reduce ? undefined : { y: contentY, opacity: contentOpacity, scale: contentScale, filter: contentBlur }
          }
          className="mx-auto max-w-5xl px-6 pb-[22vh] pt-20 text-center [@media(max-height:800px)]:pb-24 [@media(max-height:800px)]:pt-10"
        >
          <h1 className="font-[family-name:var(--font-space-grotesk)] text-balance text-[clamp(2.6rem,7vw,5.75rem)] font-medium leading-[1.05] tracking-[-0.04em]">
            <SplitReveal
              segments={[{ text: t('hero.title-before') }, { text: t('hero.title-highlight'), className: SHIMMER }]}
              delay={0.05}
            />
          </h1>
          <p
            className="lp-rise mx-auto mt-7 max-w-2xl text-pretty text-lg leading-relaxed text-muted-foreground md:text-xl"
            style={{ animationDelay: '0.25s' }}
          >
            {t('hero.subtitle')}
          </p>
          <div
            className="lp-rise mt-10 flex flex-wrap items-center justify-center gap-3"
            style={{ animationDelay: '0.35s' }}
          >
            <Magnetic>
              <Link href="/app" className={cn(pillInverse, 'group relative overflow-hidden')}>
                <span
                  aria-hidden
                  className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/3 skew-x-[-20deg] bg-[linear-gradient(90deg,transparent,oklch(1_0_0/55%),transparent)] animate-[lp-sweep_3.2s_ease-in-out_2.2s_infinite] motion-reduce:hidden"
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
        </m.div>

        <ScrollCue opacity={cueOpacity} />
      </m.div>
    </section>
  )
}
