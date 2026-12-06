'use client'

import { motion, useTransform, type MotionValue } from 'motion/react'
import { SCENE_HEIGHT, SCENE_WIDTH } from '@/features/events/lib/winterScene'
import { EventPine } from '@/features/events/ui/EventPine'

type EventForegroundPassProps = {
  progress: MotionValue<number>
}

const PINES = [
  { x: 120, base: 1040, size: 1150 },
  { x: 1330, base: 1050, size: 1120 },
  { x: 470, base: 980, size: 760 },
  { x: 990, base: 990, size: 800 }
]

export function EventForegroundPass({ progress }: EventForegroundPassProps) {
  const scale = useTransform(progress, [0, 0.45], [1, 4.2])
  const opacity = useTransform(progress, [0, 0.3, 0.42], [1, 1, 0])
  const y = useTransform(progress, [0, 0.45], ['0vh', '20vh'])

  return (
    <motion.div className="absolute inset-0 origin-[50%_55%] will-change-transform" style={{ scale, opacity, y }}>
      <svg
        viewBox={`0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}`}
        preserveAspectRatio="xMidYMax slice"
        className="size-full overflow-visible"
      >
        {PINES.map(({ x, base, size }) => (
          <EventPine key={x} x={x} base={base} size={size} shade="near" />
        ))}
      </svg>
    </motion.div>
  )
}
