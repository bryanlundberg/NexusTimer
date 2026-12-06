'use client'

import { motion } from 'motion/react'
import { LIGHT_COLORS } from '@/features/events/lib/festive'
import { noise } from '@/features/events/lib/noise'

const BULBS = 18
const SWAGS = 3

const sag = (x: number) => 4 + 20 * Math.abs(Math.sin(x * Math.PI * SWAGS))

const WIRE = Array.from({ length: 61 }, (_, i) => {
  const x = i / 60
  return `${i === 0 ? 'M' : 'L'}${(x * 100).toFixed(2)} ${sag(x).toFixed(2)}`
}).join(' ')

export function EventGarland() {
  return (
    <motion.div
      aria-hidden
      className="pointer-events-none absolute inset-x-0 top-0 h-12"
      initial={{ y: -48, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 120, damping: 14, delay: 0.1 }}
    >
      <svg viewBox="0 0 100 48" preserveAspectRatio="none" className="absolute inset-0 size-full">
        <path d={WIRE} fill="none" stroke="rgba(20,83,45,0.9)" strokeWidth={2} vectorEffect="non-scaling-stroke" />
      </svg>
      {Array.from({ length: BULBS }, (_, i) => {
        const x = (i + 0.5) / BULBS
        const color = LIGHT_COLORS[i % LIGHT_COLORS.length]
        return (
          <span
            key={i}
            className="absolute flex -translate-x-1/2 flex-col items-center"
            style={{ left: `${x * 100}%`, top: sag(x) - 1 }}
          >
            <span className="h-1 w-1.5 bg-emerald-900" />
            <motion.span
              className="h-3 w-2 rounded-b-full rounded-t-[40%]"
              style={{ backgroundColor: color, boxShadow: `0 0 10px 2px ${color}` }}
              animate={{ opacity: [0.45, 1, 0.45] }}
              transition={{
                duration: 1.4 + noise(i, 1) * 1.4,
                repeat: Infinity,
                ease: 'easeInOut',
                delay: noise(i, 2) * 2
              }}
            />
          </span>
        )
      })}
    </motion.div>
  )
}
