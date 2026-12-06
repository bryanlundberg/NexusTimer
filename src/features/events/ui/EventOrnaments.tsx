'use client'

import { ORNAMENT_COLORS } from '@/features/events/lib/festive'
import { EventOrnament } from '@/features/events/ui/EventOrnament'

type EventOrnamentsProps = {
  total: number
  claimed: number
  pending: boolean
  justLit: number | null
}

const STRINGS = [14, 26, 18, 30, 16, 24, 20]

const wireSag = (t: number) => 2 + 24 * t * (1 - t)

export function EventOrnaments({ total, claimed, pending, justLit }: EventOrnamentsProps) {
  return (
    <div className="relative w-full">
      <svg aria-hidden viewBox="0 0 100 16" preserveAspectRatio="none" className="absolute inset-x-0 top-0 h-4 w-full">
        <path
          d="M0 2 Q50 26 100 2"
          fill="none"
          stroke="rgba(15,23,42,0.28)"
          strokeWidth={1}
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <div className="relative flex justify-between px-1">
        {Array.from({ length: total }, (_, i) => {
          const t = total > 1 ? 0.04 + (0.92 * i) / (total - 1) : 0.5
          return (
            <div key={i} style={{ paddingTop: wireSag(t) }}>
              <EventOrnament
                day={i + 1}
                lit={i < claimed}
                next={pending && i === claimed}
                justLit={justLit === i}
                color={ORNAMENT_COLORS[i % ORNAMENT_COLORS.length]}
                stringLength={STRINGS[i % STRINGS.length]}
                delay={0.35 + i * 0.07}
              />
            </div>
          )
        })}
      </div>
    </div>
  )
}
