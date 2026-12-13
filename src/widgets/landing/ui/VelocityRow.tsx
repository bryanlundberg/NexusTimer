'use client'

import type { MotionValue } from 'motion/react'
import { useAnimationFrame, useMotionValue, useTransform } from 'motion/react'
import { useLandingReducedMotion } from '../model/useLandingMotion'
import * as m from 'motion/react-m'
import { cn } from '@/shared/lib/utils'

const wrap = (min: number, max: number, v: number) => {
  const range = max - min
  return ((((v - min) % range) + range) % range) + min
}

export default function VelocityRow({
  items,
  baseVelocity,
  velocity,
  outlined = false
}: {
  items: string[]
  baseVelocity: number
  velocity: MotionValue<number>
  outlined?: boolean
}) {
  const reduce = useLandingReducedMotion()
  const base = useMotionValue(0)
  const x = useTransform(base, (v) => `${wrap(-50, 0, v)}%`)
  const skewX = useTransform(velocity, [-6, 0, 6], [-12, 0, 12])
  const direction = useMotionValue(1)

  useAnimationFrame((_, delta) => {
    if (reduce) return
    const boost = velocity.get()
    if (boost < -0.05) direction.set(-1)
    else if (boost > 0.05) direction.set(1)
    const move = direction.get() * baseVelocity * (delta / 1000) * (1 + Math.abs(boost))
    base.set(base.get() + move)
  })

  const run = [...items, ...items]

  return (
    <div className="flex overflow-hidden whitespace-nowrap">
      <m.div style={{ x, skewX }} className="flex shrink-0 items-center will-change-transform">
        {[0, 1].map((copy) => (
          <div key={copy} aria-hidden={copy === 1} className="flex shrink-0 items-center">
            {run.map((item, i) => (
              <span key={`${copy}-${i}`} className="flex items-center">
                <span
                  className={cn(
                    'px-6 font-[family-name:var(--font-space-grotesk)] text-5xl font-medium leading-none tracking-[-0.04em] md:px-8 md:text-[clamp(3rem,5vw,4.5rem)]',
                    outlined || i % 2
                      ? 'text-transparent [-webkit-text-stroke:1px_var(--foreground)]'
                      : 'text-foreground'
                  )}
                >
                  {item}
                </span>
                <span
                  aria-hidden
                  className="size-3 rotate-45 border border-[var(--lp-accent)] bg-[var(--lp-accent)]/40 md:size-4"
                />
              </span>
            ))}
          </div>
        ))}
      </m.div>
    </div>
  )
}
