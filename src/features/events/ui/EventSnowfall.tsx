'use client'

import { motion } from 'motion/react'
import { noise } from '@/features/events/lib/noise'

export function EventSnowfall({ count = 48 }: { count?: number }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {Array.from({ length: count }, (_, i) => {
        const size = 1.5 + noise(i, 1) * 3.5
        const duration = 10 + noise(i, 2) * 12
        const drift = (noise(i, 4) - 0.5) * 70

        return (
          <motion.span
            key={i}
            className="absolute -top-3 rounded-full bg-white shadow-[0_0_3px_rgba(60,90,130,0.55)]"
            style={{
              left: `${noise(i, 3) * 100}%`,
              width: size,
              height: size,
              opacity: 0.55 + noise(i, 5) * 0.45,
              filter: size > 4 ? 'blur(0.6px)' : undefined
            }}
            animate={{ y: ['0vh', '105vh'], x: [0, drift, 0] }}
            transition={{ duration, repeat: Infinity, ease: 'linear', delay: -noise(i, 6) * duration }}
          />
        )
      })}
    </div>
  )
}
