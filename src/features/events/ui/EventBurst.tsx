'use client'

import { motion } from 'motion/react'
import { cn } from '@/shared/lib/utils'
import { noise } from '@/features/events/lib/noise'

type EventBurstProps = {
  count: number
  radius: number
  colors: string[]
  variant: 'spark' | 'confetti'
  className?: string
}

export function EventBurst({ count, radius, colors, variant, className }: EventBurstProps) {
  return (
    <span aria-hidden className={cn('pointer-events-none absolute top-1/2 left-1/2', className)}>
      {Array.from({ length: count }, (_, i) => {
        const angle = (i / count) * Math.PI * 2 + (noise(i, 1) - 0.5) * 0.6
        const distance = radius * (0.55 + noise(i, 2) * 0.45)
        const x = Math.cos(angle) * distance
        const y = Math.sin(angle) * distance
        const color = colors[i % colors.length]

        if (variant === 'spark') {
          return (
            <motion.span
              key={i}
              className="absolute -mt-0.5 -ml-0.5 size-1 rounded-full"
              style={{ backgroundColor: color, boxShadow: `0 0 6px ${color}` }}
              initial={{ x: 0, y: 0, opacity: 1, scale: 1.2 }}
              animate={{ x, y, opacity: 0, scale: 0.3 }}
              transition={{ duration: 0.75, ease: 'easeOut' }}
            />
          )
        }

        return (
          <motion.span
            key={i}
            className="absolute -mt-0.5 -ml-1 h-1.5 w-2.5"
            style={{ backgroundColor: color }}
            initial={{ x: 0, y: 0, opacity: 1, rotate: 0 }}
            animate={{
              x: [0, x, x * 1.15],
              y: [0, y - radius * 0.35, y + radius * 0.9],
              opacity: [1, 1, 0],
              rotate: noise(i, 3) > 0.5 ? 540 : -540
            }}
            transition={{ duration: 2.2, ease: 'easeOut', times: [0, 0.3, 1], delay: noise(i, 4) * 0.12 }}
          />
        )
      })}
    </span>
  )
}
