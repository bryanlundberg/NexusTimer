'use client'

import { AnimatePresence, motion } from 'motion/react'
import { cn } from '@/shared/lib/utils'
import DigitCells from '@/shared/ui/digit-cells/DigitCells'

const TICK_TRANSITION = { duration: 0.2, ease: [0.16, 1, 0.3, 1] } as const

type RailStatValueProps = {
  value: string
  className?: string
}

export default function RailStatValue({ value, className }: RailStatValueProps) {
  return (
    <span className={cn('relative flex justify-end overflow-hidden', className)}>
      <AnimatePresence initial={false} mode="popLayout">
        <motion.span
          key={value}
          initial={{ y: '100%', opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: '-100%', opacity: 0 }}
          transition={TICK_TRANSITION}
          className="inline-block"
        >
          <DigitCells text={value} />
        </motion.span>
      </AnimatePresence>
    </span>
  )
}
