'use client'

import { useContext } from 'react'
import { useScroll, useSpring, useTransform, useVelocity } from 'motion/react'
import { LandingScrollContext } from '../model/landingScroll'
import VelocityRow from './VelocityRow'

const EVENTS = [
  '3x3',
  '2x2',
  '4x4',
  '5x5',
  'Megaminx',
  'Pyraminx',
  'Skewb',
  'Square-1',
  'Clock',
  '6x6',
  '7x7',
  '3x3 OH'
]

export default function VelocityMarquee() {
  const container = useContext(LandingScrollContext)
  const { scrollY } = useScroll({ container })
  const smooth = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 400 })
  const velocity = useTransform(smooth, [-2000, 0, 2000], [-6, 0, 6], { clamp: false })

  return (
    <div
      aria-hidden
      className="relative flex flex-col gap-4 overflow-hidden border-b border-border py-8 [mask-image:linear-gradient(90deg,transparent,black_8%,black_92%,transparent)] md:-mx-[var(--lp-rail)] md:gap-5 md:py-10"
    >
      <VelocityRow items={EVENTS} baseVelocity={-2.2} velocity={velocity} />
      <VelocityRow items={[...EVENTS].reverse()} baseVelocity={2.2} velocity={velocity} outlined />
    </div>
  )
}
