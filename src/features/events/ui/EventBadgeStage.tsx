'use client'

import Image from 'next/image'
import { motion } from 'motion/react'
import { CONFETTI_COLORS } from '@/features/events/lib/festive'
import { EventBurst } from '@/features/events/ui/EventBurst'

type EventBadgeStageProps = {
  icon: string
  unlocked: boolean
  celebrate: boolean
}

export function EventBadgeStage({ icon, unlocked, celebrate }: EventBadgeStageProps) {
  return (
    <motion.div
      className="relative grid size-60 place-items-center"
      initial={{ scale: 0.6, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 160, damping: 16, delay: 0.15 }}
    >
      <motion.div
        aria-hidden
        className="absolute inset-0 rounded-full"
        style={{
          background: 'repeating-conic-gradient(from 0deg, rgba(234,179,8,0.28) 0deg 6deg, transparent 6deg 20deg)',
          maskImage: 'radial-gradient(circle, black 30%, transparent 70%)',
          WebkitMaskImage: 'radial-gradient(circle, black 30%, transparent 70%)'
        }}
        animate={{ rotate: 360, opacity: unlocked ? 1 : 0.45 }}
        transition={{ rotate: { duration: 50, repeat: Infinity, ease: 'linear' }, opacity: { duration: 0.8 } }}
      />
      <motion.div
        aria-hidden
        className="absolute size-36 rounded-full blur-2xl"
        animate={{ backgroundColor: unlocked ? 'rgba(56,189,248,0.35)' : 'rgba(148,163,184,0.25)' }}
        transition={{ duration: 0.8 }}
      />
      {celebrate && (
        <>
          <motion.span
            aria-hidden
            className="absolute size-36 rounded-full border-2 border-amber-400"
            initial={{ scale: 0.6, opacity: 1 }}
            animate={{ scale: 2.4, opacity: 0 }}
            transition={{ duration: 1.2, ease: 'easeOut' }}
          />
          <EventBurst count={44} radius={170} colors={CONFETTI_COLORS} variant="confetti" />
        </>
      )}
      <motion.div animate={{ y: [0, -8, 0] }} transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}>
        <motion.div
          initial={false}
          animate={{
            scale: celebrate ? [0.8, 1.2, 1] : 1,
            filter: unlocked ? 'grayscale(0) brightness(1)' : 'grayscale(1) brightness(0.9) opacity(0.75)'
          }}
          transition={{ duration: 0.9, ease: 'easeOut' }}
        >
          <Image
            src={`/achievements/${icon}`}
            unoptimized
            alt=""
            width={144}
            height={144}
            priority
            draggable={false}
            className="size-36 drop-shadow-[0_12px_24px_rgba(15,23,42,0.25)]"
          />
        </motion.div>
      </motion.div>
    </motion.div>
  )
}
