'use client'

import { Fragment, useRef } from 'react'
import { useTranslations } from 'next-intl'
import { useMotionValue, useSpring, useTransform } from 'motion/react'
import * as m from 'motion/react-m'
import { cn } from '@/shared/lib/utils'
import { CLOCK, SOLUTION, SOLVE_TIME, moveWindow, span } from '../model/assembly'
import { useSectionScroll } from '../model/useSectionScroll'
import { useLandingReducedMotion } from '../model/useLandingReducedMotion'
import { splitWords } from '../lib/splitWords'
import AssemblyCube from './AssemblyCube'
import LitWord from './LitWord'
import MoveChip from './MoveChip'

const TEXT_RANGE: [number, number] = [0.04, 0.7]

export default function AssemblyScene() {
  const t = useTranslations('LandingPage.footer')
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
  const clockColor = useTransform(
    progress,
    [CLOCK[1] - 0.005, CLOCK[1] + 0.02],
    ['oklch(0.99 0 0)', 'oklch(0.9 0.1 220)']
  )
  const clockGlow = useTransform(
    progress,
    [CLOCK[1], CLOCK[1] + 0.03, 1],
    ['0 0 0px oklch(0.86 0.12 236 / 0%)', '0 0 42px oklch(0.86 0.12 236 / 90%)', '0 0 18px oklch(0.86 0.12 236 / 50%)']
  )
  const clockBar = useTransform(progress, CLOCK, [0, 1])
  const rail = useTransform(progress, [0, 1], [0, 1])

  const words = splitWords(t('tagline'))
  const slice = (TEXT_RANGE[1] - TEXT_RANGE[0]) / words.length

  return (
    <section ref={ref} className={cn('relative', reduce ? 'h-auto' : 'h-[160vh]')}>
      <div
        className={cn(
          'sticky top-0 grid grid-rows-[minmax(0,1fr)_auto] items-center overflow-hidden md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:grid-rows-1',
          reduce ? 'min-h-[80dvh] py-16' : 'h-dvh'
        )}
      >
        <div className="relative h-full min-h-0 md:min-h-[40dvh]">
          <AssemblyCube progress={progress} />
        </div>

        <div className="relative px-6 pb-24 md:px-10 md:pb-0">
          <m.span
            aria-hidden
            style={{ scaleY: rail }}
            className="absolute left-0 top-0 hidden h-full w-px origin-top bg-[linear-gradient(var(--lp-accent),oklch(0.86_0.12_236))] md:block"
          />
          <p className="font-[family-name:var(--font-space-grotesk)] text-balance text-2xl font-medium leading-[1.15] tracking-[-0.03em] sm:text-3xl lg:text-5xl">
            {words.map((word, i) => (
              <Fragment key={i}>
                <LitWord
                  text={word.text}
                  progress={progress}
                  range={[TEXT_RANGE[0] + i * slice, TEXT_RANGE[0] + (i + 1.6) * slice]}
                />
                {word.space ? ' ' : null}
              </Fragment>
            ))}
          </p>

          <div aria-hidden className="mt-5 flex flex-wrap items-end justify-between gap-4 md:mt-12 md:gap-6">
            <div className="flex flex-wrap gap-1.5 md:gap-2">
              {SOLUTION.map((move, i) => (
                <MoveChip key={i} move={move} progress={progress} range={moveWindow(i)} />
              ))}
            </div>
            <div className="text-right">
              <m.span
                style={{ color: clockColor, textShadow: clockGlow }}
                className="block font-mono text-5xl font-semibold leading-none tabular-nums tracking-[-0.04em] md:text-7xl"
              >
                {clock}
              </m.span>
              <span className="mt-3 block h-[3px] w-full overflow-hidden rounded-full bg-white/10">
                <m.span
                  style={{ scaleX: clockBar }}
                  className="block h-full origin-left rounded-full bg-[linear-gradient(90deg,var(--lp-accent),oklch(0.9_0.1_220))]"
                />
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
