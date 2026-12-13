'use client'

import * as m from 'motion/react-m'
import { WifiOffGlyph } from '@/components/ui/glyph-icons'
import { useLandingReducedMotion } from '../model/useLandingReducedMotion'

export default function OfflineVisual() {
  const reduce = useLandingReducedMotion()

  return (
    <div className="flex items-center justify-center py-6">
      <m.span
        className="inline-flex"
        initial={{ rotate: -6 }}
        animate={reduce ? { rotate: 0 } : { rotate: 6 }}
        transition={
          reduce ? { duration: 0 } : { duration: 2.8, ease: 'easeInOut', repeat: Infinity, repeatType: 'mirror' }
        }
      >
        <WifiOffGlyph className="size-20 text-[var(--cube-red)]" strokeWidth={1.5} aria-hidden />
      </m.span>
    </div>
  )
}
