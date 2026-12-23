'use client'

import { motion } from 'motion/react'
import type { LeaderboardSolve } from '@nexustimer/contracts'
import LeaderboardPodiumPlace from '@/features/leaderboards-table/ui/LeaderboardPodiumPlace'

const VISUAL_ORDER = [1, 0, 2]

interface LeaderboardPodiumProps {
  solves: LeaderboardSolve[]
  viewerIndex: number
  viewerRowId: string
}

export default function LeaderboardPodium({ solves, viewerIndex, viewerRowId }: LeaderboardPodiumProps) {
  return (
    <div className="grid grid-cols-3 items-end gap-1.5 border-b border-border/60 sm:gap-3">
      {VISUAL_ORDER.map((place, order) => (
        <motion.div
          key={solves[place]._id}
          initial={{ y: 12 }}
          animate={{ y: 0 }}
          transition={{ duration: 0.35, delay: 0.08 * order, ease: [0.16, 1, 0.3, 1] }}
          className="min-w-0"
        >
          <LeaderboardPodiumPlace
            id={place === viewerIndex ? viewerRowId : undefined}
            solve={solves[place]}
            place={place}
          />
        </motion.div>
      ))}
    </div>
  )
}
