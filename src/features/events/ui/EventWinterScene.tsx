'use client'

import type { MotionValue } from 'motion/react'
import { noise } from '@/features/events/lib/noise'
import {
  FAR_CAPS,
  FAR_MOUNTAINS,
  HILLS,
  NEAR_CAPS,
  NEAR_MOUNTAINS,
  SCENE_WIDTH,
  hillEdge,
  hillFill,
  hillY
} from '@/features/events/lib/winterScene'
import { EventCabin } from '@/features/events/ui/EventCabin'
import { EventChristmasTree } from '@/features/events/ui/EventChristmasTree'
import { EventFence } from '@/features/events/ui/EventFence'
import { EventForegroundPass } from '@/features/events/ui/EventForegroundPass'
import { EventPine } from '@/features/events/ui/EventPine'
import { EventSceneLayer } from '@/features/events/ui/EventSceneLayer'

const FAR_TREES = Array.from({ length: 26 }, (_, i) => {
  const x = 20 + i * 55 + (noise(i, 11) - 0.5) * 30
  return { x, size: 34 + noise(i, 12) * 28 }
})

const MID_TREES = [
  { x: 70, size: 140 },
  { x: 150, size: 104 },
  { x: 420, size: 92 },
  { x: 480, size: 128 },
  { x: 560, size: 86 },
  { x: 880, size: 96 },
  { x: 950, size: 132 },
  { x: 1015, size: 84 },
  { x: 1300, size: 118 },
  { x: 1375, size: 150 }
]

const NEAR_TREES = [
  { x: 30, size: 400 },
  { x: 1420, size: 380 }
]

const EDGE_SHADOW = 'nx-event-edge-shadow'
const MID_SNOW = 'nx-event-mid-snow'
const FRONT_SNOW = 'nx-event-front-snow'
const MIST = 'nx-event-mist'

type EventWinterSceneProps = {
  progress: MotionValue<number>
}

export function EventWinterScene({ progress }: EventWinterSceneProps) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      <svg className="absolute size-0">
        <defs>
          <filter id={EDGE_SHADOW} x="-5%" y="-20%" width="110%" height="140%">
            <feDropShadow dx="0" dy="-4" stdDeviation="5" floodColor="#6f8fb3" floodOpacity="0.35" />
          </filter>
          <linearGradient id={MID_SNOW} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#f3f7fc" />
            <stop offset="0.15" stopColor="#dfe9f4" />
          </linearGradient>
          <linearGradient id={FRONT_SNOW} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="0.12" stopColor="#eef4fa" />
          </linearGradient>
          <linearGradient id={MIST} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#ffffff" stopOpacity="0" />
            <stop offset="0.6" stopColor="#ffffff" stopOpacity="0.75" />
            <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>
        </defs>
      </svg>

      <EventSceneLayer progress={progress} depth={0}>
        <path d={FAR_MOUNTAINS} fill="#c8d7ea" />
        {FAR_CAPS.map((d, i) => (
          <path key={i} d={d} fill="#f4f8fc" />
        ))}
      </EventSceneLayer>

      <EventSceneLayer progress={progress} depth={0.15}>
        <path d={NEAR_MOUNTAINS} fill="#a8bed8" />
        {NEAR_CAPS.map((d, i) => (
          <path key={i} d={d} fill="#ffffff" />
        ))}
        <rect x={0} y={540} width={SCENE_WIDTH} height={150} fill={`url(#${MIST})`} />
      </EventSceneLayer>

      <EventSceneLayer progress={progress} depth={0.35}>
        <path d={hillFill(HILLS.back)} fill="#e2ebf5" filter={`url(#${EDGE_SHADOW})`} />
        {FAR_TREES.map(({ x, size }, i) => (
          <EventPine key={i} x={x} base={hillY(HILLS.back, x) + 6} size={size} shade="far" />
        ))}
      </EventSceneLayer>

      <EventSceneLayer progress={progress} depth={0.6}>
        <path d={hillFill(HILLS.mid)} fill={`url(#${MID_SNOW})`} filter={`url(#${EDGE_SHADOW})`} />
        <path d={hillEdge(HILLS.mid)} fill="none" stroke="#ffffff" strokeWidth={3} />
        {MID_TREES.map(({ x, size }, i) => (
          <EventPine key={i} x={x} base={hillY(HILLS.mid, x) + 8} size={size} shade="mid" />
        ))}
        <EventCabin x={1140} base={hillY(HILLS.mid, 1140) + 6} />
      </EventSceneLayer>

      <EventSceneLayer progress={progress} depth={1}>
        <path d={hillFill(HILLS.front)} fill={`url(#${FRONT_SNOW})`} filter={`url(#${EDGE_SHADOW})`} />
        <path d={hillEdge(HILLS.front)} fill="none" stroke="#ffffff" strokeWidth={4} />
        <EventFence from={560} to={900} gap={68} />
        <EventChristmasTree x={260} base={hillY(HILLS.front, 260) + 14} size={300} />
        {NEAR_TREES.map(({ x, size }, i) => (
          <EventPine key={i} x={x} base={hillY(HILLS.front, x) + 40} size={size} shade="near" />
        ))}
      </EventSceneLayer>

      <EventForegroundPass progress={progress} />
    </div>
  )
}
