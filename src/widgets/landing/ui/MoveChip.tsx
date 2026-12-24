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
  const borderColor = useTransform(
    progress,
    [range[0] - 0.01, range[0]],
    ['oklch(0.95 0.008 265 / 18%)', 'oklch(0.55 0.22 262 / 100%)']
  )

  return (
    <m.span
      style={{ color, borderColor }}
      className="notch-br-sm relative inline-flex h-10 min-w-10 items-center justify-center overflow-hidden border px-2 font-mono text-lg font-bold md:h-12 md:min-w-12 md:px-3 md:text-xl"
    >
      <m.span aria-hidden style={{ scaleX: fill }} className="absolute inset-0 origin-left bg-[var(--lp-accent)]" />
      <span className="relative">{move}</span>
    </m.span>
  )
}
