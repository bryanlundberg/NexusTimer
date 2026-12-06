'use client'

import { motion } from 'motion/react'
import { EventBurst } from '@/features/events/ui/EventBurst'

type EventOrnamentProps = {
  day: number
  lit: boolean
  next: boolean
  justLit: boolean
  color: string
  stringLength: number
  delay: number
}

export function EventOrnament({ day, lit, next, justLit, color, stringLength, delay }: EventOrnamentProps) {
  const swing = next ? 7 : 2

  return (
    <motion.div
      className="relative flex flex-col items-center"
      style={{ transformOrigin: 'top center' }}
      initial={{ y: -48, opacity: 0, rotate: 0 }}
      animate={{ y: 0, opacity: 1, rotate: [-swing, swing, -swing] }}
      transition={{
        y: { type: 'spring', stiffness: 240, damping: 12, delay },
        opacity: { duration: 0.3, delay },
        rotate: { duration: next ? 2.4 : 3 + (day % 3) * 0.7, repeat: Infinity, ease: 'easeInOut' }
      }}
    >
      <span className="w-px bg-slate-400/70" style={{ height: stringLength }} />
      <span className="h-1.5 w-3 bg-[linear-gradient(90deg,#b45309,#fde68a,#b45309)]" />
      <motion.span
        className="relative grid size-10 place-items-center rounded-full text-xs font-semibold tabular-nums"
        style={
          lit
            ? {
                background: `radial-gradient(circle at 34% 28%, rgba(255,255,255,0.8), transparent 30%), radial-gradient(circle at 50% 60%, ${color}, color-mix(in srgb, ${color} 40%, black))`,
                boxShadow: `0 0 22px ${color}99`,
                color: 'rgba(255,255,255,0.95)',
                textShadow: '0 1px 2px rgba(0,0,0,0.45)'
              }
            : {
                background:
                  'radial-gradient(circle at 34% 28%, rgba(255,255,255,0.95), transparent 34%), linear-gradient(160deg, #f1f5f9, #dbe4ee)',
                boxShadow: 'inset 0 0 0 1px rgba(100,116,139,0.35), 0 4px 10px rgba(15,23,42,0.08)',
                color: 'rgba(71,85,105,0.8)'
              }
        }
        initial={false}
        animate={{ scale: justLit ? [0.4, 1.3, 1] : 1 }}
        transition={{ duration: 0.65, ease: 'easeOut' }}
      >
        {next && !lit && (
          <motion.span
            aria-hidden
            className="absolute inset-0 rounded-full border-2 border-red-500"
            animate={{ scale: [1, 1.45], opacity: [0.8, 0] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: 'easeOut' }}
          />
        )}
        {day}
        {justLit && <EventBurst count={14} radius={40} colors={['#f59e0b', '#fde68a', color]} variant="spark" />}
      </motion.span>
    </motion.div>
  )
}
