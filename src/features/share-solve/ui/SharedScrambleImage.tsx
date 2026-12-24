'use client'

import { useState } from 'react'
import type { CubeCategory } from '@/shared/const/cube-categories'
import { cn } from '@/shared/lib/utils'
import ScrambleDisplay from '@/shared/ui/scramble-display/ui/ScrambleDisplay'
import Segmented from '@/shared/ui/segmented/Segmented'

type Visualization = '2D' | '3D'

export default function SharedScrambleImage({ scramble, puzzle }: { scramble: string; puzzle: CubeCategory }) {
  const [visualization, setVisualization] = useState<Visualization>('2D')

  return (
    <div className="flex flex-col items-center gap-4 lg:col-start-1 lg:row-span-4 lg:row-start-1 lg:self-start">
      <div className="grid h-64 w-full place-items-center lg:h-96">
        <ScrambleDisplay
          show
          scramble={scramble}
          event={puzzle}
          visualization={visualization}
          className={cn(
            'flex items-center justify-center',
            visualization === '2D' ? 'h-52 w-72 lg:h-80 lg:w-[28rem]' : 'size-64 lg:size-96'
          )}
        />
      </div>
      <Segmented
        value={visualization}
        onChange={setVisualization}
        layoutId="shared-solve-visualization"
        options={[
          { value: '2D', label: '2D' },
          { value: '3D', label: '3D' }
        ]}
        className="[&>button]:min-w-20 [&>button]:justify-center"
      />
    </div>
  )
}
