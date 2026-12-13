'use client'

import type { MotionValue } from 'motion/react'
import * as m from 'motion/react-m'
import Cubelet from './Cubelet'
import type { CubeletSpec } from './Cubelet'

const CUBELETS: CubeletSpec[] = [
  { left: '7%', top: '18%', size: 54, depth: 38, tilt: -14, delay: 0.9, lit: [0, 4, 8], wide: true },
  { left: '12%', top: '67%', size: 36, depth: 22, tilt: 18, delay: 1.1, lit: [1, 3, 5, 7] },
  { left: '3%', top: '44%', size: 24, depth: 12, tilt: 32, delay: 1.3, lit: [4] },
  { left: '89%', top: '33%', size: 42, depth: 28, tilt: 22, delay: 1, lit: [2, 4, 6], wide: true },
  { left: '93%', top: '57%', size: 28, depth: 14, tilt: -24, delay: 1.25, lit: [0, 2, 6, 8] },
  { left: '82%', top: '76%', size: 60, depth: 46, tilt: -8, delay: 1.15, lit: [3, 4, 5] },
  { left: '26%', top: '9%', size: 20, depth: 10, tilt: 40, delay: 1.4, lit: [] },
  { left: '68%', top: '6%', size: 22, depth: 16, tilt: -36, delay: 1.45, lit: [1] }
]

export default function HeroCubelets({ y }: { y?: MotionValue<number> }) {
  return (
    <m.div aria-hidden style={{ y }} className="pointer-events-none absolute hidden lg:block inset-0 z-[-1]">
      {CUBELETS.map((spec, i) => (
        <Cubelet key={i} spec={spec} />
      ))}
    </m.div>
  )
}
