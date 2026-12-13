'use client'

import type { MotionValue } from 'motion/react'
import { useLandingReducedMotion } from '../model/useLandingMotion'
import * as m from 'motion/react-m'

export default function ScrollCue({ opacity }: { opacity: MotionValue<number> }) {
  const reduce = useLandingReducedMotion()

  return (
    <m.div
      aria-hidden
      style={{ opacity }}
      className="pointer-events-none absolute inset-x-0 bottom-8 flex justify-center"
    >
      <m.div
        initial={reduce ? false : { opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 1.6 }}
        className="flex h-11 w-7 justify-center rounded-full border border-foreground/60 pt-2"
      >
        <m.span
          animate={reduce ? undefined : { y: [0, 14, 0], opacity: [1, 0.2, 1] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
          className="block h-2 w-1 rounded-full bg-foreground"
        />
      </m.div>
    </m.div>
  )
}
