'use client'

import { useRef } from 'react'
import type { ReactNode } from 'react'
import { useSpring, useTransform } from 'motion/react'
import { useLandingReducedMotion } from '../model/useLandingMotion'
import * as m from 'motion/react-m'
import { useSectionScroll } from '../model/useSectionScroll'

export default function ScrollTiltFrame({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const reduce = useLandingReducedMotion()
  const progress = useSpring(useSectionScroll(ref, ['start end', 'start 0.25']), { stiffness: 90, damping: 24 })
  const rotateX = useTransform(progress, [0, 1], [14, 0])
  const scale = useTransform(progress, [0, 1], [0.94, 1])
  const y = useTransform(progress, [0, 1], [32, 0])
  const glow = useTransform(progress, [0, 1], [0, 1])

  return (
    <div ref={ref} className="relative isolate [perspective:1400px]">
      <m.div
        aria-hidden
        style={{ opacity: reduce ? 1 : glow }}
        className="pointer-events-none absolute -inset-x-3 md:-inset-x-10 -top-10 bottom-1/3 -z-10 bg-[radial-gradient(ellipse_at_center,oklch(0.55_0.22_262/45%),transparent_70%)] blur-2xl"
      />
      <m.div
        key={reduce ? 'static' : 'animated'}
        style={reduce ? undefined : { rotateX, scale, y }}
        className="origin-top will-change-transform"
      >
        {children}
      </m.div>
    </div>
  )
}
