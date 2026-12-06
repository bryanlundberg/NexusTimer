'use client'

import { motion } from 'motion/react'
import { CalendarGlyph } from '@/components/ui/glyph-icons'
import { FESTIVE_BUTTON } from '@/features/events/lib/festive'

type EventCheckInButtonProps = {
  label: string
  disabled: boolean
  onClick: () => void
}

export function EventCheckInButton({ label, disabled, onClick }: EventCheckInButtonProps) {
  return (
    <motion.button
      type="button"
      className={FESTIVE_BUTTON}
      onClick={onClick}
      disabled={disabled}
      whileHover={disabled ? undefined : { scale: 1.02 }}
      whileTap={disabled ? undefined : { scale: 0.96 }}
    >
      <motion.span
        aria-hidden
        className="absolute inset-y-0 -left-1/3 w-1/3 skew-x-[-20deg] bg-white/45 blur-sm"
        animate={{ x: ['0%', '450%'] }}
        transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut', repeatDelay: 1.2 }}
      />
      <CalendarGlyph aria-hidden className="relative size-4" />
      <span className="relative">{label}</span>
    </motion.button>
  )
}
