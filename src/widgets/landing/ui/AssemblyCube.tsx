'use client'

import type { MotionValue } from 'motion/react'
import { useTransform } from 'motion/react'
import * as m from 'motion/react-m'
import { CELEBRATE, span } from '../model/assembly'
import SolveCube from './SolveCube'

export default function AssemblyCube({ progress }: { progress: MotionValue<number> }) {
  const glow = useTransform(progress, [0.1, 0.45, 0.86, 1], [0.1, 0.5, 1, 0.7])
  const glowScale = useTransform(progress, [0.1, 0.86], [0.5, 1.2])
  const shockScale = useTransform(progress, CELEBRATE, [0.5, 3])
  const shockOpacity = useTransform(progress, (p) => {
    const t = span(p, CELEBRATE[0], CELEBRATE[1])
    return t <= 0 || t >= 1 ? 0 : (1 - t) * 0.9
  })

  return (
    <div className="relative flex w-full items-center justify-center">
      <m.div
        aria-hidden
        style={{ opacity: glow, scale: glowScale }}
        className="absolute aspect-square w-[min(90%,34rem)] rounded-full bg-[radial-gradient(circle,oklch(0.55_0.22_262/60%),oklch(0.86_0.12_236/18%)_45%,transparent_70%)] blur-2xl"
      />
      <m.div
        aria-hidden
        style={{ scale: shockScale, opacity: shockOpacity }}
        className="absolute aspect-square w-[min(40%,14rem)] rounded-full border-2 border-[oklch(0.9_0.1_220)] shadow-[0_0_40px_oklch(0.86_0.12_236/80%),inset_0_0_40px_oklch(0.86_0.12_236/60%)]"
      />
      <div className="relative aspect-square w-[min(100%,38svh)] md:w-[min(100%,78svh,43rem)]">
        <SolveCube progress={progress} />
      </div>
    </div>
  )
}
