import type { GradientStops } from '../../lib/sceneColors'
import { deepen, lighten } from '../../lib/shades'
import { SceneStops } from './SceneStops'

const OUTLINE = 'M0 -28C9 -27 21 -19 21 -2C21 14 14 28 0 34C-14 28 -21 14 -21 -2C-21 -19 -9 -27 0 -28Z'

const SHEEN: GradientStops = [
  ['var(--st-a)', 0],
  [deepen('--st-a', 36), 0.2],
  [deepen('--st-c', 66), 0.62],
  [deepen('--st-c', 84), 1]
]

export function SceneDragonScale({ id }: { id: string }) {
  return (
    <>
      <linearGradient id={`${id}sheen`} x2="0" y2="1">
        <SceneStops stops={SHEEN} />
      </linearGradient>
      <g id={id}>
        <path d={OUTLINE} fill="black" opacity=".55" transform="translate(0 4) scale(1.08)" />
        <path d={OUTLINE} fill={`url(#${id}sheen)`} />
        <path d="M-13 2C-13 -12 -8 -19 0 -21C-3 -12 -5 -4 -5 6Z" fill={lighten('--st-a', 55)} opacity=".4" />
        <path
          d="M-20.5 2C-22 -17 -10 -28 0 -28C10 -28 22 -17 20.5 2"
          fill="none"
          stroke={lighten('--st-b', 30)}
          strokeWidth="2"
          strokeLinecap="round"
        />
      </g>
    </>
  )
}
