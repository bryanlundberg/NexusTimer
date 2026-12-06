'use client'

import { motion } from 'motion/react'
import { LIGHT_COLORS } from '@/features/events/lib/festive'
import { noise } from '@/features/events/lib/noise'
import { starPath } from '@/features/events/lib/winterScene'
import { EventPine } from '@/features/events/ui/EventPine'

type EventChristmasTreeProps = {
  x: number
  base: number
  size: number
}

const BAUBLES = ['#dc2626', '#f59e0b', '#2563eb', '#dc2626', '#f59e0b', '#db2777']

const spot = (x: number, base: number, size: number, i: number, count: number, seed: number) => {
  const depth = 0.22 + 0.68 * (i / (count - 1))
  const halfWidth = 0.4 * depth * size
  const side = Math.sin(i * 2.3 + seed) * 0.75
  return { cx: x + side * halfWidth, cy: base - size + depth * size * 0.92 }
}

export function EventChristmasTree({ x, base, size }: EventChristmasTreeProps) {
  const top = base - size

  return (
    <g>
      <EventPine x={x} base={base} size={size} shade="near" />

      {Array.from({ length: 8 }, (_, i) => {
        const { cx, cy } = spot(x, base, size, i, 8, 1.3)
        return (
          <g key={`b${i}`}>
            <circle cx={cx} cy={cy} r={size * 0.026} fill={BAUBLES[i % BAUBLES.length]} />
            <circle cx={cx - size * 0.008} cy={cy - size * 0.009} r={size * 0.008} fill="#ffffff" opacity={0.7} />
          </g>
        )
      })}

      {Array.from({ length: 20 }, (_, i) => {
        const { cx, cy } = spot(x, base, size, i, 20, 4.1)
        const color = LIGHT_COLORS[i % LIGHT_COLORS.length]
        return (
          <motion.g
            key={`l${i}`}
            animate={{ opacity: [0.35, 1, 0.35] }}
            transition={{
              duration: 1.2 + noise(i, 7) * 1.4,
              repeat: Infinity,
              ease: 'easeInOut',
              delay: noise(i, 8) * 2
            }}
          >
            <circle cx={cx} cy={cy} r={size * 0.03} fill={color} opacity={0.35} />
            <circle cx={cx} cy={cy} r={size * 0.011} fill={color} />
          </motion.g>
        )
      })}

      <motion.circle
        cx={x}
        cy={top - 2}
        r={size * 0.13}
        fill="#fde68a"
        animate={{ opacity: [0.25, 0.55, 0.25] }}
        transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
      />
      <path d={starPath(x, top - 2, size * 0.075)} fill="#fbbf24" stroke="#f59e0b" strokeWidth={1.5} />
    </g>
  )
}
