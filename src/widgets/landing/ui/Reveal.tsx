'use client'

import type { ReactNode } from 'react'
import * as m from 'motion/react-m'
import { useLandingReducedMotion } from '../model/useLandingReducedMotion'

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

  return (
    <m.div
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
