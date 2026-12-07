'use client'

import { useEffect, useRef } from 'react'
import { useMotionTemplate, useMotionValue, useSpring } from 'motion/react'
import * as m from 'motion/react-m'
import { useFinePointer } from '../model/useFinePointer'

const SPRING = { stiffness: 120, damping: 20, mass: 0.6 }

export default function CursorSpotlight({ size = 520 }: { size?: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const fine = useFinePointer()
  const x = useSpring(useMotionValue(-1000), SPRING)
  const y = useSpring(useMotionValue(-1000), SPRING)
  const opacity = useSpring(useMotionValue(0), { stiffness: 80, damping: 20 })
  const background = useMotionTemplate`radial-gradient(${size}px circle at ${x}px ${y}px, oklch(1 0 0 / 16%), oklch(0.86 0.12 236 / 8%) 35%, transparent 70%)`

  useEffect(() => {
    const host = ref.current?.parentElement
    if (!fine || !host) return

    const onMove = (event: PointerEvent) => {
      const rect = host.getBoundingClientRect()
      x.set(event.clientX - rect.left)
      y.set(event.clientY - rect.top)
      opacity.set(1)
    }
    const onLeave = () => opacity.set(0)

    host.addEventListener('pointermove', onMove)
    host.addEventListener('pointerleave', onLeave)
    return () => {
      host.removeEventListener('pointermove', onMove)
      host.removeEventListener('pointerleave', onLeave)
    }
  }, [fine, x, y, opacity])

  return (
    <m.div
      ref={ref}
      aria-hidden
      style={{ background, opacity }}
      className="pointer-events-none absolute inset-0 z-[-1] mix-blend-screen"
    />
  )
}
