'use client'

import { useRef } from 'react'
import type { ReactNode } from 'react'
import { useSpring, useTransform } from 'motion/react'
import { useLandingReducedMotion } from '../model/useLandingMotion'
import * as m from 'motion/react-m'
import { useSectionScroll } from '../model/useSectionScroll'

export default function ScrollScale({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const reduce = useLandingReducedMotion()
  const progress = useSpring(useSectionScroll(ref, ['start end', 'start 0.35']), { stiffness: 100, damping: 26 })
  const scale = useTransform(progress, [0, 1], [0.88, 1])
  const borderRadius = useTransform(progress, [0, 1], [48, 16])
  const y = useTransform(progress, [0, 1], [60, 0])

  return (
    <div ref={ref}>
      <m.div
        key={reduce ? 'static' : 'animated'}
        style={reduce ? undefined : { scale, borderRadius, y }}
        className="overflow-hidden rounded-[16px]"
      >
        {children}
      </m.div>
    </div>
  )
}
