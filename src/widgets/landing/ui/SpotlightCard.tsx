'use client'

import type { PointerEvent, ReactNode } from 'react'
import { useLandingReducedMotion } from '../model/useLandingMotion'
import * as m from 'motion/react-m'
import { cn } from '@/shared/lib/utils'

export default function SpotlightCard({
  children,
  index = 0,
  className
}: {
  children: ReactNode
  index?: number
  className?: string
}) {
  const reduce = useLandingReducedMotion()

  const onMove = (event: PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    event.currentTarget.style.setProperty('--spot-x', `${event.clientX - rect.left}px`)
    event.currentTarget.style.setProperty('--spot-y', `${event.clientY - rect.top}px`)
  }

  return (
    <m.div
      key={reduce ? 'static' : 'animated'}
      onPointerMove={onMove}
      initial={reduce ? false : { opacity: 0, y: 40, scale: 0.97 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.8, delay: (index % 3) * 0.12, ease: [0.16, 1, 0.3, 1] }}
      className={cn('group/spot relative isolate', className)}
    >
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 z-[1] opacity-0 transition-opacity duration-500 [background:radial-gradient(420px_circle_at_var(--spot-x)_var(--spot-y),oklch(0.86_0.12_236/12%),transparent_65%)] group-hover/spot:opacity-100"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 z-[1] opacity-0 transition-opacity duration-500 [mask:linear-gradient(#000_0_0)_content-box_exclude,linear-gradient(#000_0_0)] p-px [background:radial-gradient(260px_circle_at_var(--spot-x)_var(--spot-y),oklch(0.86_0.12_236/90%),transparent_70%)] group-hover/spot:opacity-100"
      />
      {children}
    </m.div>
  )
}
