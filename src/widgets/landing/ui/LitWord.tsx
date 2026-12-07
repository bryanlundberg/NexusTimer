'use client'

import type { MotionValue } from 'motion/react'
import { useTransform } from 'motion/react'
import * as m from 'motion/react-m'

export default function LitWord({
  text,
  progress,
  range
}: {
  text: string
  progress: MotionValue<number>
  range: [number, number]
}) {
  const opacity = useTransform(progress, range, [0.14, 1])
  const filter = useTransform(progress, range, ['blur(4px)', 'blur(0px)'])
  const y = useTransform(progress, range, [10, 0])

  return (
    <m.span style={{ opacity, filter, y }} className="inline-block">
      {text}
    </m.span>
  )
}
