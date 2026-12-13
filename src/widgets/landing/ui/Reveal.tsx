'use client'

import type { ReactNode } from 'react'
import { useLandingReducedMotion } from '../model/useLandingMotion'
import * as m from 'motion/react-m'

export default function Reveal({
  children,
  delay = 0,
  y = 24,
  className
}: {
  children: ReactNode
  delay?: number
  y?: number
  className?: string
}) {
  const reduce = useLandingReducedMotion()

  // Motion retains initial inline styles across prop changes. Remount to discard a pending reveal.
  return (
    <m.div
      key={reduce ? 'static' : 'animated'}
      className={className}
      initial={reduce ? false : { opacity: 0, y, filter: 'blur(8px)' }}
      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={{ once: true, amount: 0.5 }}
      transition={{ duration: 0.8, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </m.div>
  )
}
