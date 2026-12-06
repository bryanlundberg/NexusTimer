'use client'

import type { ReactNode } from 'react'
import { motion, useTransform, type MotionValue } from 'motion/react'
import { SCENE_HEIGHT, SCENE_WIDTH } from '@/features/events/lib/winterScene'

type EventSceneLayerProps = {
  progress: MotionValue<number>
  depth: number
  children: ReactNode
}

export function EventSceneLayer({ progress, depth, children }: EventSceneLayerProps) {
  const scale = useTransform(progress, [0, 1], [1, 1 + 0.06 * depth])
  const lift = useTransform(progress, [0, 0.3, 1], [-(12 + 34 * depth), -(10 + 30 * depth), 6])
  const y = useTransform(lift, (v) => `${v}vh`)

  return (
    <motion.div className="absolute inset-0 origin-bottom will-change-transform" style={{ scale, y }}>
      <svg
        viewBox={`0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}`}
        preserveAspectRatio="xMidYMax slice"
        className="size-full overflow-visible"
      >
        {children}
      </svg>
    </motion.div>
  )
}
