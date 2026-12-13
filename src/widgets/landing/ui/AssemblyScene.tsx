'use client'

import { useRef } from 'react'
import { useTranslations } from 'next-intl'
import { useMotionValue, useSpring, useTransform } from 'motion/react'
import { useLandingReducedMotion } from '../model/useLandingMotion'
import * as m from 'motion/react-m'
import { Link } from '@/shared/config/i18n/navigation'
import { cn } from '@/shared/lib/utils'
import { pillSolid } from '../lib/pill'
import { CLOCK, SOLUTION, SOLVE_TIME, moveWindow, span } from '../model/assembly'
import { useSectionScroll } from '../model/useSectionScroll'
import AssemblyCube from './AssemblyCube'
import MoveChip from './MoveChip'

export default function AssemblyScene() {
  const t = useTranslations('LandingPage')
  const ref = useRef<HTMLElement>(null)
  const reduce = useLandingReducedMotion()
  const scrolled = useSpring(useSectionScroll(ref, ['start start', 'end end']), {
    stiffness: 140,
    damping: 30,
    mass: 0.4
  })
  const done = useMotionValue(1)
  const progress = reduce ? done : scrolled
  const clock = useTransform(progress, (p) => (span(p, CLOCK[0], CLOCK[1]) * SOLVE_TIME).toFixed(2))
  const clockBar = useTransform(progress, CLOCK, [0, 1])
  const clockColor = useTransform(progress, (p) => (p >= CLOCK[1] ? 'var(--lp-clock-end)' : 'var(--lp-clock)'))

  return (
    <section ref={ref} className={cn('relative', !reduce && 'min-h-[240svh]')}>
      <div
        className={cn(
          'grid min-h-svh items-center overflow-hidden pb-10 pt-16 md:grid-cols-2 md:py-20',
          !reduce && 'sticky top-0'
        )}
      >
        <div className="relative flex items-center justify-center">
          <AssemblyCube progress={progress} />
        </div>
        <div className="relative px-4 text-center md:border-l md:border-border md:px-8 md:text-left xl:px-10">
          <h2 className="font-[family-name:var(--font-space-grotesk)] text-balance text-[clamp(2rem,4.4vw,4rem)] font-medium leading-[1.05] tracking-[-0.04em]">
            {t('assembly.title')}
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-pretty text-base leading-relaxed text-muted-foreground md:mx-0 lg:text-xl">
            {t('assembly.description')}
          </p>
          <div aria-hidden className="mt-6 flex flex-col items-center gap-5 md:mt-8 md:items-start">
            <div className="flex w-full max-w-[21rem] gap-1.5 sm:gap-2">
              {SOLUTION.map((move, i) => (
                <MoveChip key={i} move={move} progress={progress} range={moveWindow(i)} />
              ))}
            </div>
            <div>
              <m.span
                style={{ color: clockColor }}
                className="block font-mono text-5xl font-semibold leading-none tabular-nums tracking-[-0.04em] lg:text-6xl"
              >
                {clock}
              </m.span>
              <span className="mt-2 block h-[3px] overflow-hidden rounded-full bg-foreground/15">
                <m.span
                  style={{ scaleX: clockBar }}
                  className="block h-full origin-left bg-linear-to-r from-primary to-[var(--lp-clock-end)]"
                />
              </span>
            </div>
          </div>
          <Link href="/app" className={cn(pillSolid, 'mt-7')}>
            {t('hero.cta-primary')}
          </Link>
        </div>
      </div>
    </section>
  )
}
