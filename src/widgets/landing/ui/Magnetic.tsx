'use client'

import type { PointerEvent, ReactNode } from 'react'
import { useMotionValue, useSpring } from 'motion/react'
import * as m from 'motion/react-m'
import { useFinePointer } from '../model/useFinePointer'

const PULL = 0.32
const SPRING = { stiffness: 220, damping: 15, mass: 0.5 }

export default function Magnetic({ children }: { children: ReactNode }) {
  const fine = useFinePointer()
  const x = useSpring(useMotionValue(0), SPRING)
  const y = useSpring(useMotionValue(0), SPRING)

  const onMove = (event: PointerEvent<HTMLSpanElement>) => {
    if (!fine) return
    const rect = event.currentTarget.getBoundingClientRect()
    x.set((event.clientX - rect.left - rect.width / 2) * PULL)
    y.set((event.clientY - rect.top - rect.height / 2) * PULL)
  }

  const onLeave = () => {
    x.set(0)
    y.set(0)
  }

  return (
    <m.span
      style={{ x, y }}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      whileTap={{ scale: 0.95 }}
      className="inline-flex"
    >
      {children}
    </m.span>
  )
}
