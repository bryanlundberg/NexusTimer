'use client'

import type { MotionValue } from 'motion/react'
import { useTransform } from 'motion/react'
import * as m from 'motion/react-m'

export default function MoveChip({
  move,
  progress,
  range
}: {
  move: string
  progress: MotionValue<number>
  range: [number, number]
}) {
  const fill = useTransform(progress, range, [0, 1])
  const color = useTransform(
    progress,
    [range[0] - 0.01, range[0], range[1]],
    ['oklch(1 0 0 / 45%)', 'oklch(1 0 0 / 100%)', 'oklch(1 0 0 / 100%)']
  )
  const scale = useTransform(progress, [range[0] - 0.02, range[0], range[1], range[1] + 0.02], [1, 1.12, 1.12, 1])

  return (
    <m.span
      style={{ color, scale }}
      className="relative inline-flex h-10 min-w-12 items-center justify-center overflow-hidden rounded-[10px] border border-white/15 px-3 font-mono text-lg font-semibold md:h-12 md:min-w-14 md:text-xl"
    >
      <m.span
        aria-hidden
        style={{ scaleX: fill }}
        className="absolute inset-0 origin-left bg-[linear-gradient(90deg,oklch(0.55_0.22_262/55%),oklch(0.86_0.12_236/45%))]"
      />
      <span className="relative">{move}</span>
    </m.span>
  )
}
