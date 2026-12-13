'use client'

import { useContext } from 'react'
import { useScroll, useSpring } from 'motion/react'
import * as m from 'motion/react-m'
import { LandingScrollContext } from '../model/landingScroll'

export default function ScrollProgress() {
  const container = useContext(LandingScrollContext)
  const { scrollYProgress } = useScroll({ container })
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 26, mass: 0.4 })

  return (
    <m.div
      aria-hidden
      style={{ scaleX }}
      className="pointer-events-none absolute inset-x-0 top-0 z-[60] h-[3px] origin-left bg-linear-to-r from-primary to-[var(--lp-clock-end)]"
    />
  )
}
