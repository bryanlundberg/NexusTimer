'use client'

import * as m from 'motion/react-m'
import { cn } from '@/shared/lib/utils'
import { useLandingReducedMotion } from '../model/useLandingReducedMotion'

export type CubeletSpec = {
  left: string
  top: string
  size: number
  depth: number
  tilt: number
  delay: number
  lit: number[]
  wide?: boolean
}

export default function Cubelet({ spec }: { spec: CubeletSpec }) {
  const reduce = useLandingReducedMotion()
  const sticker = spec.size / 3 - 2

  return (
    <div style={{ left: spec.left, top: spec.top }} className={cn('absolute', !spec.wide && 'hidden md:block')}>
      <m.div
        initial={reduce ? false : { opacity: 0, scale: 0.4, rotate: spec.tilt - 90 }}
        animate={
          reduce
            ? undefined
            : {
                opacity: [0, 1, 1],
                scale: 1,
                rotate: [spec.tilt - 90, spec.tilt, spec.tilt + 8, spec.tilt],
                y: [0, -16, 0]
              }
        }
        transition={{
          opacity: { duration: 1.2, delay: spec.delay, times: [0, 0.5, 1] },
          scale: { duration: 1.2, delay: spec.delay, ease: [0.16, 1, 0.3, 1] },
          rotate: { duration: 14, delay: spec.delay, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' },
          y: { duration: 5 + spec.depth * 0.08, delay: spec.delay, repeat: Infinity, ease: 'easeInOut' }
        }}
        style={reduce ? { rotate: spec.tilt } : undefined}
        className="grid grid-cols-3 gap-[2px] rounded-[6px] border border-white/25 bg-white/[0.04] p-[3px] backdrop-blur-[2px]"
      >
        {Array.from({ length: 9 }, (_, i) => (
          <span
            key={i}
            style={{ width: sticker, height: sticker }}
            className={cn(
              'rounded-[2px] transition-colors duration-700',
              spec.lit.includes(i) ? 'bg-white/80 shadow-[0_0_10px_oklch(1_0_0/60%)]' : 'bg-white/10'
            )}
          />
        ))}
      </m.div>
    </div>
  )
}
