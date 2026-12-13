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
  const clipPath = useTransform(progress, range, ['inset(0 100% 0 0)', 'inset(0 0% 0 0)'])

  return (
    <span className="notch-br-sm relative inline-flex h-10 min-w-0 flex-1 items-center justify-center border border-border bg-card font-mono text-base font-bold text-muted-foreground md:h-12 md:text-xl">
      {move}
      <m.span
        style={{ clipPath }}
        className="absolute -inset-px grid place-items-center bg-primary text-primary-foreground"
      >
        {move}
      </m.span>
    </span>
  )
}
