import { tenths } from '../../lib/sceneShapes'

export interface OrbitThread {
  radius: number
  tone: string
  thickness: number
  opacity: number
  dashes: string
}

interface SceneOrbitThreadsProps {
  threads: readonly OrbitThread[]
  side: 'near' | 'far'
}

export function SceneOrbitThreads({ threads, side }: SceneOrbitThreadsProps) {
  return threads.map(({ radius, tone, thickness, opacity, dashes }, index) => (
    <path
      key={index}
      d={`M${tenths(-radius)} 0A${tenths(radius)} ${tenths(radius * 0.15)} 0 0 ${side === 'near' ? 0 : 1} ${tenths(radius)} 0`}
      stroke={tone}
      strokeWidth={thickness}
      opacity={opacity}
      strokeDasharray={dashes}
    />
  ))
}
